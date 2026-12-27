"""Fittings of a fighting ship, drawn by measurement like the rest of the
hardware in forged.py: guns that run out towards -z with their trunnions over
the origin, the bow and the mortar for the foredeck, and what the crew hauls,
steers and signals with."""
import math
import numpy as np
from forged import STUFF,spin,arc,tau,FORGED
from remake import unit
STUFF.update({
 'bronze':((126,86,46),(214,168,96),.44,.26,.9,'metal_plate_02',.5,.95),
 'gilt':((196,142,56),(246,206,122),.42,.26,.7,'metal_plate_02',.6,.35),
 'hemp':((150,120,78),(188,158,110),.96,.92,0,'hessian_230',.09,.8),
 'cord':((66,52,40),(104,86,64),.95,.9,0,'hessian_230',.09,.8),
 'horn':((255,196,108),(255,226,160),.4,.4,0,'white_rough_plaster',.5,.35),
 'ochre':((132,54,34),(150,104,66),.66,.52,0,'rough_wood',.7,.9),
})
O=np.eye(4)
def plank(f,outline,x0,x1,stuff,**k):
 """A board sawn to an outline of (z, y), from x0 to x1"""
 e=.006;c=np.mean(outline,0)
 ring=lambda x,s:[(x,y+(c[1]-y)*s,z+(c[0]-z)*s) for z,y in outline]
 f.loft([ring(x0,.02),ring(x0+e,0),ring(x1-e,0),ring(x1,.02)],stuff,crease=30,**k)
def ring_bolt(f,at,axis,r=.032):
 at=np.array(at,float);d=unit(np.array(axis,float));f.lathe([(.014,0),(.014,.008),(.007,.012),(.007,.03)],'iron',8,(at,d))
 p=at+d*.036-np.array([0,r*.8,0]);side=unit(np.cross(d,[0,1.,0]));f.sweep([p+side*math.cos(a)*r+np.array([0,1,0])*math.sin(a)*r for a in np.linspace(0,tau,17)[:-1]],.0055,'iron',7,closed=True,up=d)

def barrel(f,o,d,s,stuff,scale=1.,long=1.):
 """A gun from its cascabel to its muzzle mouldings; s=distance breech to origin"""
 P=[(.003,-.142),(.026,-.136),(.041,-.112),(.03,-.082),(.022,-.06),(.03,-.045),(.075,-.03),(.118,-.012),(.142,.0),(.152,.012),(.152,.044),(.141,.056),(.138,.06),(.136,.27),(.143,.278),(.143,.314),(.134,.322),(.127,.6),(.133,.607),(.133,.64),(.123,.648),(.112,.95),(.1,1.27),(.107,1.277),(.107,1.304),(.096,1.312),(.089,1.58),(.096,1.645),(.112,1.71),(.115,1.735),(.108,1.756),(.09,1.766),(.064,1.766)]
 f.lathe([(r*scale,h*long-s) for r,h in P],stuff,30,(o,d),crease=34,caps=(False,False))
 f.lathe([(.064*scale,1.766*long-s),(.06*scale,1.36*long-s),(.002,1.36*long-s)],'soot',22,(o,d),caps=(False,False))

def navalgun(f):
 """A bronze six-pounder on a truck carriage, 2 m over all, its axis .66 m up"""
 A=.66
 barrel(f,(0,A,0),(0,0,-1),.54,'bronze')
 for s in (-1,1):
  f.at(O);f.lathe([(.05,.1),(.05,.232),(.046,.238)],'bronze',18,((0,A-.03,-.07),(s,0,0)),caps=(False,True))
  # Dolphins to lift her by.
  f.sweep([(s*.05,A+.112,.0),(s*.052,A+.158,-.018),(s*.052,A+.172,-.075),(s*.052,A+.158,-.132),(s*.05,A+.108,-.15)],lambda t:.0135-.004*abs(2*t-1),'bronze',9,up=(1,0,0))
  cheek=[(-.44,.17),(-.44,.575),(-.41,.61),(.05,.645),(.1,.645),(.1,.53),(.27,.53),(.27,.415),(.44,.415),(.44,.31),(.62,.31),(.62,.17),(.4,.17),(.36,.215),(-.12,.215),(-.16,.17)]
  a,b=(.15,.228) if s>0 else (-.228,-.15);plank(f,cheek,a,b,'ochre')
  # Cap squares over the trunnions, and the iron along the brackets.
  f.sweep([(s*.189,A-.032,.07),(s*.189,A-.026,.012),(s*.189,A+.02,-.022),(s*.189,A+.029,-.07),(s*.189,A+.02,-.118),(s*.189,A-.026,-.152),(s*.189,A-.034,-.21)],(.062,.012),'iron',square=.3,up=(0,1,0))
  f.sweep([(s*.2305,.2,-.28),(s*.2305,.6,-.28)],(.046,.007),'iron',square=.3,up=(s,0,0));f.sweep([(s*.2305,.2,.34),(s*.2305,.4,.34)],(.046,.007),'iron',square=.3,up=(s,0,0))
  for z,y in ((-.28,.52),(-.28,.28),(.34,.34),(.0,.43),(.18,.36)):f.lathe([(.016,0),(.016,.006),(.008,.013),(.001,.014)],'iron',10,((s*.231,y,z),(s,0,0)))
  ring_bolt(f,(s*.231,.44,.16),(s,0,0));ring_bolt(f,(s*.231,.26,.52),(s,0,0))
  for z,r in ((-.29,.165),(.5,.145)):
   f.lathe([(r-.012,.245),(r,.253),(r,.322),(r-.012,.33),(.062,.332),(.058,.345),(.03,.347),(.002,.347)],'dark',26,((0,r,z),(s,0,0)),caps=(True,False),crease=40)
   f.lathe([(r+.0005,.27),(r+.004,.272),(r+.004,.304),(r+.0005,.306)],'iron',26,((0,r,z),(s,0,0)),caps=(False,False))
   f.sweep([(s*.352,r-.05,z),(s*.352,r+.05,z)],(.014,.012),'iron',square=.3,up=(1,0,0))
 for z,r in ((-.29,.165),(.5,.145)):f.sweep([(-.245,r+.01,z),(.245,r+.01,z)],(.12,.12),'dark',square=.08);f.lathe([(.034,-.345),(.034,.345)],'iron',10,((0,r,z),(1,0,0)))
 f.block((-.15,.33,-.42),(.15,.56,-.33),'ochre');f.block((-.148,.29,-.05),(.148,.335,.58),'oak')
 f.loft([[(x*w,y,z) for x,y in ((-1,.336),(1,.336),(1,h),(-1,h))] for z,w,h in ((.62,.075,.5),(.2,.06,.35))],'oak',crease=20);f.lathe([(.016,0),(.018,.03),(.012,.05),(.02,.085),(.012,.1)],'dark',10,((0,.42,.62),(0,.1,1)))
def falconet(f):
 """A swivel gun in its iron yoke; pivot of the trunnions at the origin"""
 barrel(f,(0,0,0),(0,0,-1),.41,'bronze',.52,.86)
 for s in (-1,1):f.lathe([(.024,.045),(.024,.112),(.02,.116)],'bronze',14,((0,-.008,-.02),(s,0,0)),caps=(False,True))
 f.sweep([(-.096,.034,-.02),(-.098,-.02,-.02),(-.094,-.11,-.02),(-.062,-.19,-.02),(0,-.218,-.02),(.062,-.19,-.02),(.094,-.11,-.02),(.098,-.02,-.02),(.096,.034,-.02)],lambda t:(.046-.012*abs(2*t-1),.016),'iron',square=.25,up=(1,0,.001))
 f.lathe([(.03,-.225),(.034,-.235),(.034,-.26),(.024,-.27),(.022,-.4),(.018,-.45),(.002,-.46)][::-1],'iron',14,((0,0,-.02),(0,1,0)))
 f.sweep([(0,.0,.53),(0,.005,.62),(0,-.02,.74),(0,-.085,.84),(0,-.12,.88)],lambda t:.017-.004*t,'iron',10,up=(1,0,0));f.lathe([(.018,-.01),(.026,.0),(.026,.05),(.02,.07),(.003,.075)],'dark',12,((0,-.1,.862),(0,-.62,.7)))
def mortar(f):
 """A pitch mortar in a cheeked bed on a turntable"""
 d=np.array([0,.77,-.64]);o=np.array([0,.02,.03])
 f.lathe([(.02,-.3),(.1,-.285),(.155,-.24),(.178,-.19),(.186,-.18),(.186,-.14),(.176,-.13),(.17,.08),(.18,.088),(.18,.128),(.17,.136),(.178,.36),(.2,.39),(.216,.42),(.216,.46),(.2,.474),(.142,.476)],'bronze',34,(o,d),caps=(False,False),crease=34)
 f.lathe([(.142,.476),(.12,.08),(.002,.06)],'soot',26,(o,d),caps=(False,False))
 for s in (-1,1):
  f.lathe([(.048,.14),(.048,.262)],'bronze',18,(o,(s,0,0)),caps=(False,True))
  a,b=(.19,.262) if s>0 else (-.262,-.19);plank(f,[(-.34,-.4),(-.34,-.22),(-.14,.0),(-.06,.045),(.1,.045),(.2,-.05),(.36,-.2),(.36,-.4)],a,b,'ochre')
  f.sweep([(s*.226,-.02,-.12),(s*.226,.052,-.05),(s*.226,.075,.03),(s*.226,.052,.11),(s*.226,-.02,.17)],(.06,.013),'iron',square=.3)
  for z,y in ((-.25,-.3),(.26,-.3),(0,-.18)):f.lathe([(.018,0),(.018,.007),(.009,.015),(.001,.016)],'iron',10,((s*.263,y,z),(s,0,0)))
  f.sweep([(s*.267,-.38,-.17),(s*.267,-.12,-.17)],(.05,.007),'iron',square=.3,up=(s,0,0))
 f.block((-.19,-.4,-.32),(.19,-.29,.34),'dark')
 f.lathe([(.46,-.5),(.475,-.49),(.475,-.42),(.46,-.41),(.002,-.41)],'oak',36,caps=(True,False),crease=40);f.lathe([(.477,-.475),(.482,-.472),(.482,-.438),(.477,-.435)],'iron',36,caps=(False,False))
def ballista(f):
 """A windlass bow with steel limbs, a bolt on the slide; pivot at the origin"""
 f.sweep([(0,0,.86),(0,0,.3),(0,0,-.5),(0,0,-.86)],lambda t:(.15-.03*t,.17-.05*t),'oak',square=.14)
 f.sweep([(0,.082,.6),(0,.082,-.86)],(.05,.016),'brass',square=.2)
 for z in (-.79,-.62,-.18,.24,.66):f.sweep([(0,0,z-.018),(0,0,z+.018)],(.172-.012*(z<-.5),.186-.03*(z<-.5)),'iron',square=.12)
 for s in (-1,1):
  f.sweep([(0,.0,-.7),(s*.2,.004,-.735),(s*.5,.01,-.76),(s*.82,.014,-.7),(s*1.08,.016,-.55),(s*1.24,.018,-.37),(s*1.285,.02,-.285)],lambda t:(.036-.02*t,.098-.056*t),'steel',square=.22,up=(0,1,0))
  f.sweep([(s*1.268,.02,-.325),(s*.62,.05,.05),(s*.03,.098,.4)],.0085,'hemp',8)
  for z in (-.72,):f.sweep([(s*.05,-.1,z),(s*.115,-.06,z),(s*.115,.07,z),(s*.05,.105,z)],(.04,.01),'iron',square=.25,up=(0,0,1))
  # The winch, a crank each side.
  f.lathe([(.03,0),(.03,.02),(.016,.022),(.016,.1)],'iron',12,((s*.07,.02,.72),(s,0,0)));q=.8 if s>0 else .8+math.pi;c=np.array([s*.165,.02,.72]);e=c+np.array([0,math.sin(q)*.2,math.cos(q)*.2])
  f.sweep([c,e],(.024,.013),'iron',square=.25,up=(1,0,0));f.lathe([(.013,0),(.019,.02),(.016,.06),(.019,.1),(.013,.115)],'dark',12,(e,(s,0,0)))
 f.lathe([(.05,-.085),(.05,-.07),(.032,-.066),(.032,.066),(.05,.07),(.05,.085)],'dark',16,((0,.02,.72),(1,0,0)))
 f.sweep([(0,.075,.68),(0,.088,.46)],.009,'hemp',8);f.block((-.03,.085,.385),(.03,.125,.43),'steel')
 # The bolt, barbed.
 f.lathe([(.012,-.3),(.014,-.28),(.0135,.92)],'oak',10,((0,.105,.08),(0,0,-1)))
 f.loft([[(w*x,.105+h*y,z) for x,y in ((1,0),(0,1),(-1,0),(0,-1))] for z,w,h in ((-.95,.016,.016),(-.99,.02,.018),(-1.0,.045,.012),(-1.2,.002,.002))],'steel',crease=20)
 for a in (0,2.1,4.2):f.sweep([(math.sin(a)*.03,.105+math.cos(a)*.03,.12),(math.sin(a)*.036,.105+math.cos(a)*.036,.34)],(.003,.05),'ochre',square=.2,up=(math.sin(a),math.cos(a),0))
 # The yoke it turns in.
 f.sweep([(-.105,.02,.0),(-.11,-.1,.0),(-.075,-.19,.0),(0,-.215,0),(.075,-.19,0),(.11,-.1,0),(.105,.02,0)],(.06,.018),'iron',square=.25,up=(1,0,.001));f.lathe([(.034,-.235),(.04,-.225),(.04,-.212)],'iron',16);f.lathe([(.026,-.46),(.03,-.24)],'iron',14)
def deadeye(f):
 """Two deadeyes and their lanyard, for the foot of a shroud, .5 m tall and facing +x"""
 for y in (.12,.36):
  f.lathe([(.05,-.026),(.066,-.022),(.074,-.01),(.07,-.004),(.07,.004),(.074,.01),(.066,.022),(.05,.026)],'dark',20,((0,y,0),(1,0,0)))
  up=y>.2
  f.sweep(arc(.0745,-.25 if up else math.pi-.25,math.pi+.25 if up else tau+.25,19,(0,y,0),'zy'),.0085 if up else .007,'cord' if up else 'iron',8,up=(1,0,0))
  for z,h in ((-.028,-.012),(0,.024),(.028,-.012)):
   for s in (-1,1):f.lathe([(.0105,.0255),(.0105,.0272)],'soot',8,((0,y+h*(1 if up else -1),z),(s,0,0)))
 for i,z in enumerate((-.028,0,.028)):
  a=.12+(.012 if i!=1 else -.024);b=.36+(-.012 if i!=1 else .024)
  for s in (-1,1):f.sweep([(s*.02,a,z),(s*.031,a+.02,z),(s*.018,(a+b)/2,z*.96),(s*.031,b-.02,z),(s*.02,b,z)],.0062,'hemp',7,up=(0,0,1))
 # A few turns taken round above, and the strap to the hull below.
 f.lathe([(.011,.448),(.019,.452),(.02,.5),(.012,.505)],'cord',10);f.sweep([(0,.042,0),(0,.0,0),(-.004,-.06,0)],(.034,.009),'iron',square=.25,up=(1,0,0));f.lathe([(.012,0),(.012,.008),(.004,.013)],'iron',8,((.003,-.03,0),(1,0,0)))
def sternlamp(f):
 """A great six-sided lantern for the taffrail, .86 m tall from its socket"""
 f.lathe([(.034,0),(.044,.01),(.038,.03),(.024,.05),(.03,.075),(.05,.1),(.09,.125),(.15,.142),(.166,.15),(.166,.168),(.15,.176),(.03,.18)],'gilt',26,crease=36,caps=(True,False))
 r0,r1=.135,.175;y0,y1=.176,.5;hexa=lambda r,y,k=0:[(r*math.cos(a+k),y,-r*math.sin(a+k)) for a in np.arange(6)*tau/6]
 f.loft([hexa(r0-.012,y0),hexa(r1-.012,y1)],'horn',(False,False),crease=10,density=.7)
 for i in range(6):
  a=i*tau/6;c,s=math.cos(a),math.sin(a);f.sweep([(c*r0,y0-.004,s*r0),(c*r1,y1+.004,s*r1)],(.018,.018),'gilt',square=.3,up=(c,0,s))
  b=a+tau/6;m=lambda r,y:np.array([r*(c+math.cos(b))/2,y,r*(s+math.sin(b))/2])
  f.sweep([m(r0,y0)*[1.02,1,1.02],m(r1,y1)*[1.02,1,1.02]],(.008,.008),'gilt',square=.3,up=(c,0,s))
  y=(y0+y1)/2+.02;r=(r0+r1)/2+.004;f.sweep([(c*r,y,s*r),(math.cos(b)*r,y,math.sin(b)*r)],(.008,.008),'gilt',square=.3)
 for r,y,w in ((r0+.004,y0+.003,.018),(r1+.004,y1-.003,.022)):f.sweep([(r*math.cos(a),y,r*math.sin(a)) for a in np.arange(6)*tau/6],(w,w),'gilt',square=.28,up=(0,1,0),closed=True)
 f.loft([hexa(.205,.506),hexa(.2,.522),hexa(.165,.55),hexa(.14,.6),hexa(.105,.645),hexa(.06,.67),hexa(.05,.68)],'gilt',crease=24)
 for i in range(6):a=i*tau/6+tau/12;f.sweep([(math.cos(a)*r,y,math.sin(a)*r) for r,y in ((.17,.515),(.192,.55),(.186,.585),(.166,.595))],lambda t:(.034-.02*t,.008),'gilt',square=.3,up=(math.cos(a),0,math.sin(a)))
 f.lathe([(.048,.675),(.062,.69),(.062,.7),(.036,.712),(.022,.73),(.036,.752),(.04,.77),(.03,.79),(.012,.805),(.016,.82),(.01,.845),(.001,.86)],'gilt',20,crease=36,caps=(False,False))
def shiplamp(f):
 """A tin and horn lantern to carry or hang, .5 m from its foot to the ring"""
 f.lathe([(.078,0),(.088,.004),(.088,.012),(.08,.018),(.076,.04),(.082,.046),(.082,.054),(.03,.056)],'iron',26,crease=34,caps=(True,False))
 f.lathe([(.0665,.054),(.0685,.06),(.0685,.232),(.0665,.238)],'horn',22,caps=(False,False),crease=60,density=.8)
 for i in range(6):
  a=i*tau/6;c,q=math.cos(a),math.sin(a);f.sweep([(c*.077,.05,q*.077),(c*.077,.245,q*.077)],.0042,'iron',7)
 for y in (.115,.18):f.sweep([(.0785*math.cos(a),y,.0785*math.sin(a)) for a in np.arange(26)*tau/26],.0032,'iron',6,closed=True,up=(0,1,0))
 # The hood, pierced for the draught under its cap.
 f.lathe([(.07,.236),(.094,.238),(.096,.246),(.09,.254),(.074,.276),(.052,.302),(.036,.318),(.033,.324),(.033,.35),(.05,.356),(.052,.363),(.03,.378),(.012,.386),(.009,.4),(.002,.402)],'iron',26,crease=34,caps=(True,False))
 for i in range(8):a=i*tau/8;f.lathe([(.0052,.0333),(.0052,.0342)],'soot',8,((0,.337,0),(math.cos(a),0,math.sin(a))))
 # A bail over the top, with the ring it is hung by.
 for q in (-1,1):f.lathe([(.007,0),(.007,.008),(.003,.012),(.001,.013)],'brass',8,((q*.088,.262,0),(q,0,0)))
 f.sweep([(math.cos(a)*.096,.262+math.sin(a)*.196,0) for a in np.linspace(0,math.pi,25)],.0034,'iron',7,up=(0,0,1))
 f.sweep([(.022*math.cos(a),.479+.021*math.sin(a),0.) for a in np.arange(16)*tau/16],.0034,'iron',7,closed=True,up=(0,0,1))
def cresset(f):
 """An iron fire basket for the head of a harbour post, .62 m across"""
 f.lathe([(.075,-.16),(.085,-.155),(.085,-.02),(.1,-.01),(.1,.02),(.05,.045),(.045,.1),(.07,.125),(.002,.13)],'iron',18,crease=30,caps=(True,False))
 bow=lambda t:(.07+.235*math.sin(min(1,t*1.15)*math.pi/2)**1.15,.1+.46*t)
 for i in range(10):
  a=i*tau/10;c,q=math.cos(a),math.sin(a)
  f.sweep([(c*bow(t)[0],bow(t)[1],q*bow(t)[0]) for t in np.linspace(0,1,8)]+[(c*.325,.6,q*.325),(c*.35,.615,q*.35)],lambda t:(.032-.012*t,.011),'iron',square=.3,up=(c,.3,q))
 for t,w in ((.2,.03),(.55,.028),(.93,.036)):
  r,y=bow(t);f.sweep([((r+.008)*math.cos(a),y,(r+.008)*math.sin(a)) for a in np.arange(30)*tau/30],(w,.01),'iron',square=.3,closed=True,up=(0,1,0))
 f.lathe([(.05,.128),(.17,.17),(.19,.2),(.002,.2)],'soot',20,caps=(False,False))
def buoy(f):
 """A marker cask with a withy staff and a scrap of red cloth, floating at 0"""
 f.lathe([(.002,-.17),(.1,-.165),(.112,-.15),(.142,-.02),(.146,.02),(.142,.06),(.112,.18),(.1,.182),(.094,.172),(.002,.17)],'dark',22,crease=34,caps=(False,False))
 for y,r in ((-.12,.1195),(-.045,.1385),(.085,.1375),(.15,.1215)):f.lathe([(r-.001,y),(r+.0035,y+.003),(r+.0035,y+.021),(r-.001,y+.024)],'iron',22,caps=(False,False))
 f.lathe([(.022,.165),(.024,.17),(.018,.2)],'oak',10);f.sweep([(0,.17,0),(.008,.42,.004),(.002,.66,0),(.012,.86,.004)],lambda t:.011-.004*t,'oak',8)
 for z in range(3):f.sweep([(.012*math.cos(a),.205+z*.011,.012*math.sin(a)+.001) for a in np.arange(12)*tau/12],.006,'cord',6,closed=True,up=(0,1,0))
 cloth=lambda x,v:(.012+x*.3,.84-v*(.17-.05*x)-.05*x*x,.03*math.sin(x*8.)*x+.01*v)
 f.loft([[cloth(x,0),cloth(x,1),tuple(np.array(cloth(x,1))+[0,0,.004]),tuple(np.array(cloth(x,0))+[0,0,.004])] for x in np.linspace(0,1,10)],'ochre',crease=40)
 for q in (-1,1):f.sweep([(.0,-.16,0),(q*.03,-.34,.01),(0,-.6,0)],.008,'hemp',6)
def capstan(f):
 """Eight whelps round an oak drum, bars in its head, .98 m high"""
 f.lathe([(.36,0),(.37,.01),(.37,.07),(.35,.08)],'dark',32,crease=40);f.lathe([(.25,.08),(.22,.2),(.19,.42),(.2,.6),(.23,.68)],'oak',28,caps=(False,False))
 for i in range(8):f.at(spin(i*tau/8));f.sweep([(.29,.085,0),(.25,.16,0),(.215,.3,0),(.205,.45,0),(.225,.6,0),(.25,.675,0)],lambda t:(.075-.01*t,.05),'oak',square=.2,up=(1,0,0))
 f.at(O);f.lathe([(.27,.675),(.29,.69),(.29,.71),(.28,.72),(.28,.86),(.29,.87),(.29,.895),(.26,.92),(.1,.955),(.06,.965),(.002,.968)],'dark',36,crease=36,caps=(True,False))
 for y in (.725,.835):f.lathe([(.281,y),(.286,y+.002),(.286,y+.02),(.281,y+.022)],'iron',36,caps=(False,False))
 for i in range(8):
  f.at(spin(i*tau/8+.2));f.block((.2805,.76,-.028),(.283,.822,.028),'soot',edge=.0005)
  if i%2==0:f.sweep([(.2,.79,0),(.8,.79,0),(1.3,.79,0)],lambda t:.031-.01*t,'oak',10)
 for y in range(4):f.at(O);f.sweep(arc(.232+.004*math.sin(y),0,tau,33,(0,.32+y*.034,0),'xz')[:-1],.0165,'hemp',8,closed=True)
def binnacle(f):
 """A turned stand with a gimballed brass bowl leaning to the helmsman (+z)"""
 f.lathe([(.2,0),(.21,.012),(.21,.04),(.18,.06),(.13,.075),(.1,.1),(.085,.16),(.1,.2),(.11,.24),(.1,.3),(.075,.5),(.068,.66),(.09,.72),(.085,.735),(.12,.76),(.125,.785),(.1,.8)],'oak',28,crease=36)
 for y,r in ((.2,.106),(.72,.093)):f.lathe([(r,y),(r+.006,y+.003),(r+.006,y+.02),(r,y+.023)],'brass',28,caps=(False,False))
 for s in (-1,1):f.sweep([(s*.05,.795,0),(s*.15,.83,0),(s*.212,.9,0),(s*.226,.98,0),(s*.226,1.03,0)],(.034,.012),'brass',square=.3,up=(0,0,1));f.lathe([(.02,0),(.02,.01),(.01,.02),(.001,.021)],'brass',12,((s*.23,1.0,0),(s,0,0)))
 f.at(spin(.42,'x',(0,1.0,0)))
 f.lathe([(.03,-.13),(.09,-.12),(.15,-.08),(.18,-.02),(.186,.03),(.2,.034),(.2,.05),(.188,.056),(.178,.05),(.174,.03),(.002,.024)],'brass',36,crease=34,caps=(True,False));f.at(O)
def windlass(f):
 """The anchor windlass: a barrel between two bitts, the cable round it, 1.7 m wide"""
 for s in (-1,1):
  f.sweep([(s*.62,0,0),(s*.62,.78,0)],(.15,.2),'dark',square=.1,up=(0,0,1));f.sweep([(s*.62,.775,0),(s*.62,.83,0)],(.18,.23),'oak',square=.2,up=(0,0,1));f.sweep([(s*.62,.05,.09),(s*.62,.28,.3),(s*.62,.04,.52)],(.12,.12),'dark',square=.12,up=(1,0,0))
  f.sweep([(s*.702,.36,-.12),(s*.702,.36,.12)],(.05,.01),'iron',square=.3,up=(1,0,0))
  f.lathe([(.14,.7),(.15,.71),(.15,.82),(.17,.84),(.17,.87),(.15,.88)],'dark',10,((0,.44,0),(s,0,0)),crease=15)
 f.lathe([(.15,-.54),(.155,-.53),(.155,-.12),(.13,-.1),(.13,.1),(.155,.12),(.155,.53),(.15,.54)],'oak',12,((0,.44,0),(1,0,0)),crease=15)
 for x in (-.5,-.13,.13,.5):f.lathe([(.156,x-.016),(.161,x-.014),(.161,x+.014),(.156,x+.016)],'iron',12,((0,.44,0),(1,0,0)),crease=15,caps=(False,False))
 for i in range(6):f.lathe([(.024,.15),(.024,.158)],'soot',4,((-.33 if i%2 else .33,.44,0),(0,math.cos(i*tau/6),math.sin(i*tau/6))))
 f.sweep([(.0-.09+.18*t,.44+math.sin(t*3*tau)*.152,math.cos(t*3*tau)*.152) for t in np.linspace(0,1,55)],.024,'hemp',9,up=(1,0,0))
 f.sweep([(.33,.52,.12),(.36,.95,.5)],lambda t:.026-.006*t,'oak',10)
SHIP={'navalgun':(navalgun,5200,1024,()),'falconet':(falconet,2400,512,()),'mortar':(mortar,3000,1024,()),'ballista':(ballista,3400,1024,()),'deadeye':(deadeye,1300,256,()),'shiplamp':(shiplamp,3000,512,('horn',)),'cresset':(cresset,3400,512,()),'buoy':(buoy,1500,256,()),
 'sternlamp':(sternlamp,3000,512,('horn',)),'capstan':(capstan,3600,1024,()),'binnacle':(binnacle,2400,512,()),'windlass':(windlass,2600,1024,())}
FORGED.update(SHIP)
