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
 """Wide in the brim, pinched in the crown, rained on for ten years"""
 side=np.sin(Q)**2;front=np.clip(np.cos(Q),0,1);curl=lambda o:(o/.088)**1.6*(.026*side-.012*front**2-.004)+.0025*(o/.088)*np.sin(3*Q+.8)
 pinch=lambda y:1-.12*np.exp(-((np.abs(np.sin(Q))-.42)/.22)**2)*(np.cos(Q)>0)*max(0,min(1,(y-.03)/.06))
 R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[loop(Q,1,o,curl(o)) for o in (.02,.045,.07,.085)]+[loop(Q,1,.0885,curl(.088)+.0022)]+[loop(Q,1,o,curl(o)+.0046) for o in (.085,.07,.045,.02,.006)]+[loop(Q,1.02,0,.01)]
 for y,k in ((.03,1.0),(.055,.965),(.08,.915),(.098,.85),(.11,.76),(.1135,.66),(.109,.55),(.1,.4),(.095,.2),(.0945,.04)):R.append(loop(Q,k*pinch(y),0,y+.008*np.cos(Q)*(y/.11)-.006*np.sin(Q)**2*(y>.1)))
 f.loft(R,'felt',(False,True),crease=70);tape(f,1.012,0,.009,.031,'strap',.0006)
 f.sweep(smooth([(.094,.016,.02),(.0985,.03,.026),(.099,.052,.036),(.094,.078,.05),(.086,.1,.066)],9),lambda t:(.017*math.sin(min(1,t*1.1+.12)*math.pi)**.6+.002,.0016),'plume',6,up=(1,0,0))
def straw(f):
 """For hay, eels, and anything else that is done bent over in the sun"""
 wave=lambda o:(o/.11)**1.3*(-.006+.007*np.sin(2*Q+.5)+.004*np.sin(5*Q+1)+.012*np.clip(np.cos(Q),0,1)**2)
 R=[loop(Q,.97,0,.018),loop(Q,1,0,.001)]+[loop(Q,1,o,wave(o)) for o in (.025,.055,.085,.106)]+[loop(Q,1,.1115+.0015*np.sin(17*Q),wave(.11)+.0024)]+[loop(Q,1,o,wave(o)+.005) for o in (.106,.085,.055,.025,.006)]+[loop(Q,1.02,0,.01)]
 for y,k in ((.03,1.0),(.055,.985),(.072,.955),(.082,.9),(.086,.8),(.0875,.55),(.088,.2),(.088,.04)):R.append(loop(Q,k,0,y+.002*np.sin(2*Q+1)))
 f.loft(R,'plait',(False,True),crease=62);tape(f,1.014,0,.01,.034,'ribbon',.0008)
 for a,b in ((.028,-.0),(.05,-.03)):f.sweep(smooth([(.0,.024,.112),(.006+a*.3,.012,.128),(a,.002,.15+b*.3),(a*1.5,-.012,.182+b)],9),lambda t:(.018*(1-.3*t),.0012),'ribbon',6,up=(0,1,0))
def tricorne(f):
 """Three corners, a gold edge and a cockade: a pilot of the first class"""
 w=.092;lift=.5+.5*np.cos(3*Q);th=np.maximum(1.72-1.32*lift**1.3,.22)
 def brim(t,over):s=th*t;o=w*np.sin(s)/th;y=w*(1-np.cos(s))/th;return loop(Q,1,o-over*np.sin(s),y+over*np.cos(s))
 ts=(.12,.3,.5,.7,.86,.96);R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[brim(t,0) for t in ts]+[brim(1,.0015)]+[brim(t,.0036) for t in ts[::-1]]+[loop(Q,1.02,0,.008)]
 for y,k in ((.028,1.0),(.05,.985),(.07,.94),(.083,.86),(.09,.72),(.093,.5),(.0935,.2),(.0935,.04)):R.append(loop(Q,k,0,y))
 f.loft(R,'navy',(False,True),crease=66);e=brim(1.0,.0018);f.sweep(e,(.0062,.0052),'gold',7,closed=True)
 c=np.array(brim(.62,-.004)[N//6+1]);n=unit(np.array([c[0],0.,c[2]]));u=unit(np.cross([0,1.,0],n))
 for r,s,d in ((.02,'ribbon',0),(.013,'linen',.0022),(.0065,'gold',.0042)):f.lathe([(.001,-.002),(r,-.002),(r,.001+d),(.001,.003+d)],s,18,(tuple(c+n*.003),tuple(n)),caps=(False,False))
def topper(f):
 """Not a tall one. There are beams in most of the rooms he does business in"""
 side=np.sin(Q)**2;c=lambda o:(o/.048)**1.8*(.022*side-.004)
 R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[loop(Q,1,o,c(o)) for o in (.015,.032,.044)]+[loop(Q,1,.048,c(.048)+.002)]+[loop(Q,1,o,c(o)+.0044) for o in (.044,.032,.015,.004)]+[loop(Q,1.01,0,.009)]
 for y,k in ((.03,.995),(.06,.985),(.09,.99),(.112,1.02),(.119,1.026),(.1225,1.0),(.123,.7),(.123,.25),(.123,.04)):R.append(loop(Q,k,0,y))
 f.loft(R,'silk',(False,True),crease=50);tape(f,1.004,0,.009,.036,'strap')
def tuque(f):
 """Red wool, folded up at the edge, with its tail over one ear. The voyageurs
 wore theirs like this, and so has everybody since"""
 rib=.0012*np.cos(22*Q)
 f.loft([loop(Q,.98,0,.012),loop(Q,1,.002,-.004),loop(Q,1,.0075+rib,-.007),loop(Q,1,.0105+rib,.0),loop(Q,1,.0105+rib,.018),loop(Q,1,.0095+rib,.034),loop(Q,1,.005,.038),loop(Q,.99,.001,.034)],'knit',(False,False),crease=60)
 path=smooth([(0,.03,0),(0,.07,.004),(.004,.105,.012),(.018,.134,.026),(.05,.146,.044),(.082,.125,.06),(.099,.085,.07),(.104,.045,.074)],22);R=[]
 for i,p in enumerate(path):
  t=i/21;T=unit(path[min(21,i+1)]-path[max(0,i-1)]);X=unit(np.cross(T,[0,0,-1.]) if abs(T[2])<.9 else np.array([1.,0,0]));Z=np.cross(X,T);k=np.interp(t,[0,.12,.25,.4,.55,.75,1],[1,.99,.92,.74,.46,.27,.17]);b=1+.03*np.sin(3*Q+t*9)*min(1,t*4)
  R.append(p+(X*(RX*k*b*np.sin(Q))[:,None]-Z*(RZ*k*b*np.cos(Q))[:,None]*(1 if T[1]>.2 else 1)))
 f.loft(R,'knit',(False,True),crease=70);c=path[-1]+np.array([.002,-.018,0]);rng=f.rng
 for i in range(34):
  d=unit(rng.standard_normal(3));f.sweep([c+d*.004,c+d*.017,c+d*.023+np.array([0,-.004,0])],lambda t:.0052-.0024*t,'knit',5,density=.6)
def bonnet(f):
 """Wide, flat, blue and never quite straight"""
 f.loft([loop(Q,.975,0,.02),loop(Q,1,0,-.004),loop(Q,1,.004,-.005),loop(Q,1,.0062,.004),loop(Q,1,.0058,.02),loop(Q,1,.003,.026)],'knit',(False,False),crease=60)
 lean=lambda y,k:(.012*k,y+.014*np.sin(Q)*-1*k+.008*np.cos(Q)*k,.012*k);R=[loop(Q,1,.002,.022)]
 for y,out,k in ((.03,.012,.3),(.036,.028,.7),(.043,.038,1),(.052,.04,1),(.06,.033,1)):x,Y,z=lean(y,k);R.append(loop(Q,1,out+.0022*np.sin(9*Q+y*60),Y,x,z))
 for y,s in ((.067,1.12),(.071,.9),(.073,.6),(.074,.25),(.0745,.04)):x,Y,z=lean(y,s);R.append(loop(Q,s,.002*np.sin(5*Q+1)*s,Y,.012,.012))
 f.loft(R,'felt',(False,True),crease=74);c=np.array([.012,.08,.012]);rng=f.rng
 for i in range(22):d=unit(rng.standard_normal(3)*np.array([1,.8,1])+np.array([0,.3,0]));f.sweep([c,c+d*.012],lambda t:.0045-.002*t,'knit',5,density=.6)
def peaked(f):
 """A master of the Thripp Line, or somebody who has bought his hat"""
 f.loft([loop(Q,.975,0,.02),loop(Q,1,0,-.002),loop(Q,1,.003,-.002),loop(Q,1,.0045,.004),loop(Q,1,.005,.036),loop(Q,1,.003,.04)],'navy',(False,False),crease=50)
 up=lambda y,k:y+.016*np.cos(Q)*k;R=[loop(Q,1,.003,.038),loop(Q,1,.006,up(.043,.5)),loop(Q,1,.02,up(.05,.9)),loop(Q,1,.025,up(.056,1)),loop(Q,1,.022,up(.062,1))]+[loop(Q,k,0,up(y,k)) for k,y in ((1.05,.066),(.75,.069),(.3,.07),(.04,.0702))];f.loft(R,'duck',(False,True),crease=60);f.sweep(loop(Q,1,.0235,up(.0595,1)),.0014,'navy',6,closed=True)
 q=np.linspace(-1.02,1.02,25);w=.05*np.cos(q/1.02*math.pi/2)**.55
 def visor(t,h):return loop(q,1,.003+w*t,.004-.024*t**1.4*(w/.05)+h)
 rows=[visor(t,0) for t in (0,.35,.7,.97)]+[visor(1.,.0012)]+[visor(t,.0028) for t in (.97,.7,.35,0)];f.loft(np.transpose(np.array(rows),(1,0,2)),'patent',(True,True),crease=60)
 cord=loop(np.linspace(-1.05,1.05,24),1,.0072,.0105);f.sweep(cord,.0026,'gold',7,lay=0)
 for s in (0,-1):f.lathe([(.0045,0),(.0045,.002),(.001,.0035)],'gold',10,(tuple(cord[s]),tuple(unit(cord[s]*np.array([1,0,1])))),caps=(False,False))
 c=np.array([0,.022,-RZ-.0052]);f.lathe([(.0125,-.001),(.0135,.0012),(.0105,.0022),(.0095,.0012),(.001,.0012)],'gold',22,(tuple(c),(0,0,-1)),caps=(False,False))
 for i in range(8):a=i*tau/8;f.sweep([c+np.array([0,0,-.0022]),c+np.array([.0165*math.sin(a),.0165*math.cos(a),-.0016])],.0011,'gold',5)
def souwester(f):
 """Oiled canvas, longer behind, so that the lake goes down the outside"""
 back=np.clip(-np.cos(Q),0,1);W=.04+.062*back**1.3+.006*np.sin(Q)**2;drop=lambda t:-(t**1.2)*(.018+.05*back**1.2)+.012*t**2*np.clip(np.cos(Q),0,1)**2
 R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[loop(Q,1,W*t,drop(t)) for t in (.25,.5,.75,.95)]+[loop(Q,1,W,drop(1)+.0014)]+[loop(Q,1,W*t,drop(t)+.0036) for t in (.95,.75,.5,.25,.06)]+[loop(Q,1.02,0,.009)]
 g=lambda k:1+.012*np.exp(-(np.minimum.reduce([np.abs((Q-a+math.pi)%tau-math.pi) for a in (0,tau/4,tau/2,3*tau/4)])/.07)**2)*k
 for y,k in ((.03,1.0),(.055,.965),(.078,.88),(.095,.73),(.105,.52),(.109,.28),(.11,.1),(.11,.03)):R.append(loop(Q,k*g(1),0,y))
 f.loft(R,'oilskin',(False,True),crease=56)
 for t in (.4,.68,.9):f.sweep(loop(Q,1,W*t,drop(t)+.0042),.0008,'cord',5,closed=True,density=.5)
def circlet(f):
 """Three fingers of gold, higher over the brow, with one blue stone"""
 h=.011+.011*np.exp(-(((Q+math.pi)%tau-math.pi)/.32)**2)+.0035*np.maximum(0,np.cos(((Q+math.pi)%tau-math.pi)*6))*(np.abs((Q+math.pi)%tau-math.pi)<1.4)
 f.loft([loop(Q,1.03,0,0),loop(Q,1.03,.0026,.0008),loop(Q,1.03,.0032,h*.5),loop(Q,1.03,.0024,h),loop(Q,1.03,0,h+.0004),loop(Q,1.03,-.0006,h*.5),loop(Q,1.03,0,0)],'gold',(False,False),crease=40)
 for y in (.0016,):f.sweep(loop(Q,1.03,.0036,y),.0012,'gold',5,closed=True)
 c=(0,.0125,-RZ*1.03-.0024);f.lathe([(.0064,-.001),(.0064,.0016),(.0052,.0024)],'gold',16,(c,(0,0,-1)),caps=(False,False));f.lathe([(.005,.001),(.0044,.0036),(.0022,.0052),(.0004,.0056)],'stone',14,(c,(0,0,-1)),caps=(False,False))
 for a in (-.52,-.27,.27,.52):p=loop(np.array([a]),1.03,.0034,.0075)[0];n=unit(p*np.array([1,0,1]));f.lathe([(.0026,-.001),(.0024,.0012),(.0004,.0024)],'stone' if abs(a)>.4 else 'pearl',9,(tuple(p),tuple(n)),caps=(False,False))
def kettle(f):
 """Hammered out of one plate in the forges at Red Kilns, and warm in no weather"""
 brim=lambda o:-(o/.055)**1.1*(.022-.006*np.cos(Q)**2)
 R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[loop(Q,1,o,brim(o)) for o in (.018,.036,.05)]+[loop(Q,1,.0555,brim(.055)+.0014),loop(Q,1,.0545,brim(.055)+.0044)]+[loop(Q,1,o,brim(o)+.0036) for o in (.05,.036,.018,.004)]+[loop(Q,1.02,0,.008)]
 comb=lambda y:1+.0*y
 for y,k in ((.03,1.01),(.052,.985),(.075,.91),(.094,.77),(.107,.56),(.113,.33),(.115,.12),(.1152,.03)):R.append(loop(Q,k,0,y+.004*np.exp(-(np.sin(Q)/.16)**2)*(k<.9)))
 f.loft(R,'steel',(False,True),crease=48);tape(f,1.018,0,.012,.03,'steel')
 for i in range(14):a=i*tau/14;p=loop(np.array([a]),1.018,.0024,.021)[0];n=unit(p*np.array([1,0,1]));f.lathe([(.0038,-.0005),(.0034,.0014),(.0004,.0026)],'brass',8,(tuple(p),tuple(n)),caps=(False,False))
def furhat(f):
 """Muskrat, with the flaps tied up over the top"""
 rng=f.rng;wild=lambda a:a*(np.sin(11*Q+rng.uniform(0,6))*.5+np.sin(19*Q+rng.uniform(0,6))*.5)
 cuff=[(0,-.006),(.012,-.01),(.022,-.002),(.027,.014),(.026,.034),(.02,.05),(.009,.057),(0,.05)];f.loft([loop(Q,.97,0,.016)]+[loop(Q,1,o+wild(.0016),y+wild(.0014)) for o,y in cuff],'fur',(False,False),crease=80)
 R=[loop(Q,1,.004,.046)]
 for y,k in ((.062,1.03),(.082,1.0),(.1,.9),(.112,.72),(.118,.45),(.12,.18),(.1205,.03)):R.append(loop(Q,k,wild(.0014),y+.003*np.sin(2*Q)))
 f.loft(R,'suede',(False,True),crease=70)
 for s in (-1,1):
  f.loft([[(s*(.1+.008*math.sin(t*math.pi)-t**1.6*.07),.05+t*.077,z*(1-.25*t)) for z in np.linspace(-.05,.05,9)]+[(s*(.114+.008*math.sin(t*math.pi)-t**1.6*.076),.052+t*.084,z*(1-.25*t)) for z in np.linspace(.05,-.05,9)] for t in np.linspace(0,1,8)],'fur',(True,True),crease=80)
 f.sweep(smooth([(-.03,.137,0),(-.012,.142,.004),(.006,.142,-.003),(.022,.138,.004),(.05,.133,.012),(.078,.112,.016)],14),.0022,'cord',6)
def knit():
 """Stocking stitch: columns of little Vs"""
 n=1024;t=(np.arange(n)+.5)/n;s,u=np.meshgrid(t,t,indexing='ij');cols=16;rows=20;c=u*cols%1-.5;r=(s*rows+np.abs(c)*1.1)%1-.5
 h=np.sqrt(np.clip(1-(np.abs(np.abs(c)-.25)/.25)**2,0,1))*np.sqrt(np.clip(1-(r/.5)**2,0,1));y=np.random.default_rng(21).standard_normal((n,n));fz=nd.gaussian_filter(y,(4,1.2),mode='wrap');fz/=fz.std();return h*.0026+fz*.00022,.34+.62*h**.8+.06*fz
def fur():
 n=1024;rng=np.random.default_rng(22);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.3,np.float32)
 for i in range(5200):
  a=rng.normal(math.pi/2,.34);L=int(rng.uniform(70,170));t=np.arange(L);y,x=rng.uniform(0,n,2);bend=rng.uniform(-.0016,.0016);cy=y+math.sin(a)*t+bend*t*t*.4;cx=x+math.cos(a)*t+bend*t*t;w=1.1+2.2*(1-t/L);tone=rng.uniform(.55,1.2)
  for o in (-2.4,-1.6,-.8,0,.8,1.6,2.4):
   on=np.abs(o)<=w;yy=cy[on].astype(int)%n;xx=(cx[on]+o).astype(int)%n;u=1-(o/w[on])**2*.6;h[yy,xx]=.0006+i/5200*.0034+u*.0012;lum[yy,xx]=tone*(.4+.5*u)*(.75+.5*(t[on]/L))
 return nd.gaussian_filter(h,.8,mode='wrap'),nd.gaussian_filter(lum,.7,mode='wrap')
DRAWN={'~knit':(knit,.06),'~fur':(fur,.07)}
STUFF={'felt':((212,208,200),(236,232,224),.96,.9,0,'rough_linen',.09,.35),'strap':((62,42,28),(106,76,50),.55,.42,0,'rough_linen',.12,.25),'plait':((206,172,104),(232,204,142),.8,.66,0,'~weave',.05,.5),'ribbon':((128,34,34),(164,62,54),.6,.5,0,'rough_linen',.1,.3),
 'navy':((30,38,58),(58,68,92),.9,.8,0,'rough_linen',.12,.5),'silk':((34,30,32),(74,68,70),.34,.24,0,'rough_linen',.08,.25),'knit':((206,200,190),(236,230,220),.98,.92,0,'~knit',.06,1.),'duck':((220,216,202),(240,236,226),.86,.8,0,'rough_linen',.12,.4),
 'patent':((18,17,18),(46,44,46),.16,.12,0,'white_rough_plaster',.4,.08),'oilskin':((196,140,38),(224,176,72),.36,.28,0,'rough_linen',.16,.4),'stone':((24,58,150),(70,120,210),.08,.06,0,'white_rough_plaster',.4,.05),'pearl':((226,220,206),(244,240,232),.2,.16,0,'white_rough_plaster',.4,.05),
 'fur':((74,50,32),(150,112,78),.96,.9,0,'~fur',.07,1.),'suede':((108,76,48),(148,112,76),.86,.78,0,'rough_linen',.14,.4),'plume':((120,110,96),(214,206,190),.8,.7,0,'~fur',.05,.5)}
HATS={'hat_'+k:v for k,v in {'felt':(felt,0,512,()),'straw':(straw,0,512,()),'tricorne':(tricorne,0,512,()),'topper':(topper,0,512,()),'tuque':(tuque,0,512,()),'bonnet':(bonnet,0,512,()),'peaked':(peaked,0,512,()),'souwester':(souwester,0,512,()),'circlet':(circlet,0,256,()),'kettle':(kettle,0,512,()),'fur':(furhat,0,512,())}.items()}
