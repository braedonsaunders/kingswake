"""Where the joints of each animal are. The side view faces +z, heights are shares
of the whole height, and lengths are in the same unit. tall is the height in metres
of the picture's full extent, ears, antlers or raised tail included."""
import great
def b(tall,hips,chest,neck,head,nose,tail,shoulder,hip,knee,elbow,hock=(.15,-.12),wrist=(.1,-.06),**k):
 return dict(tall=tall,hips=hips,chest=chest,neck=neck,head=head,nose=nose,tail=tail,shoulder=shoulder,hip=hip,knee=knee,elbow=elbow,hock=hock,wrist=wrist,**k)
BEASTS={
 'ox':b(1.805,(.606,-.441),(.587,.183),(.67,.35),(.762,.555),(.596,.798),[(.815,-.57),(.73,-.678),(.492,-.698),(.239,-.72)],(.514,.18),(.526,-.466),(.36,-.391),(.33,.153),(.212,-.059),(.108,-.047),turn=-65.3,mid=-.049,rigid=great.horns,fit=True,apart=True,straight=(-.049,.37,33,.286,.466),photo=True,solid=222,muzzle=True,paint=great.ox,light=1.06,belly=.342,girth=.175,low=.105,tris=9970),
 'vesksnapper':b(1.1846,(.396,-.277),(.393,.262),(.428,.572),(.491,.888),(.53,1.253),[(.443,-.514),(.257,-.76),(.122,-1.012,.044),(.108,-1.251,.1)],(.318,.428),(.312,-.244),(.197,-.368),(.218,.522),(.135,-.026),(.112,-.091),mid=-.023,headx=.038,turn=-56,grade=(.07,.038),fit=True,rigid=great.shell,paint=great.snapper,light=1.22,belly=.272,girth=.193,low=.091,tris=10250),
 'irontusk':b(3.115,(.535,-.401),(.535,-.058),(.611,.128),(.653,.283),(.568,.483),[(.585,-.472),(.525,-.535)],(.465,.018),(.474,-.412),(.326,-.355),(.304,-.004),(.195,-.062),(.083,-.041),mid=.05,headx=.084,turn=-56,fit=True,trim=great.lichen,rigid=great.rack,paint=great.irontusk,light=1.22,belly=.33,girth=.131,low=.115,tris=10500),
 'warbear':b(1.653,(.584,-.472),(.608,.126),(.647,.337),(.699,.529),(.59,.814),[(.605,-.733),(.55,-.811)],(.507,.199),(.528,-.554),(.337,-.493),(.307,.149),(.142,-.077),(.125,-.063),turn=-47.2,fit=True,straight=(0,.405,14,.317,.52),grade=(.007,-.016),rigid=great.tack,trim=great.claws,photo=True,solid=225,paint=great.barding,girth=.207,belly=.32,light=1.08,rough=138,tris=10350),
 'barrowhound':b(1.26,(.697,-.393),(.653,.136),(.744,.277),(.866,.507),(.815,.78),[(.746,-.466),(.562,-.565,.01),(.4,-.657,.069),(.354,-.764,.12)],(.568,.244),(.622,-.37),(.441,-.34),(.386,.183),(.204,-.056),(.107,-.062),mid=-.023,turn=-56.5,fit=True,rigid=great.collar,charm=(.006,.677,.456),paint=great.hound,headx=.005,straight=(-.019,.383,17,.253,.5),grade=(.044,.017),light=1.27,girth=.156,belly=.45,tris=9720),
 'redthroat':b(1.517,(.65,-.396),(.66,.12),(.7,.285),(.802,.514),(.67,.8),[(.69,-.54),(.46,-.603,.03),(.215,-.68,.098)],(.57,.235),(.573,-.406),(.39,-.312),(.344,.15),(.197,-.068),(.102,-.063),mid=-.024,belly=.4,girth=.19,turn=-59,light=1.09,fit=True,torn=True,straight=(-.024,.435,37,.255,.524),paint=great.redthroat,apart=True),
 'bear':b(1.05,(.72,-.4),(.68,.12),(.76,.3),(.84,.46),(.72,.72),[(.76,-.62),(.68,-.68)],(.6,.2),(.62,-.42),(.42,-.36),(.37,.2),belly=.3,girth=.18),
 'skunk':b(.36,(.5,-.22),(.48,.12),(.53,.25),(.58,.36),(.46,.54),[(.56,-.3),(.72,-.35),(.9,-.42)],(.38,.18),(.4,-.24),(.25,-.22),(.22,.2),(.12,-.1),(.08,-.05),belly=.18,girth=.13,light=1.7),
 'beaver':b(.36,(.6,-.42),(.58,.16),(.62,.36),(.72,.58),(.6,.96),[(.42,-.68),(.4,-.86)],(.36,.4),(.42,-.42),(.3,-.36),(.24,.42),(.14,-.12),(.08,-.04),belly=.12,girth=.26,low=.36),
 'moose':b(2.55,(.66,-.42),(.64,.08),(.68,.22),(.74,.38),(.62,.55),[(.7,-.5),(.55,-.53)],(.52,.14),(.55,-.42),(.43,-.35),(.26,.15),(.3,-.15),(.08,-.05),belly=.4,girth=.15,crown=.83,tris=12000,light=1.25),
 'wolf':b(.95,(.68,-.36),(.66,.12),(.72,.24),(.83,.44),(.72,.66),[(.66,-.47,.03),(.42,-.57,.08),(.12,-.63,.13)],(.52,.22),(.55,-.38),(.42,-.29),(.36,.16),(.2,-.1),(.09,-.05),belly=.42,girth=.13),
 'fox':b(.52,(.66,-.2),(.62,.18),(.68,.3),(.8,.48),(.7,.68),[(.62,-.32),(.45,-.48,.06),(.22,-.62,.14)],(.5,.28),(.52,-.2),(.4,-.13),(.36,.24),(.2,-.1),(.09,-.05),belly=.42,girth=.12),
 'sheep':b(1.0,(.76,-.5),(.7,.16),(.74,.3),(.86,.44),(.74,.68),[(.8,-.63),(.67,-.69)],(.5,.2),(.52,-.52),(.36,-.5),(.33,.2),(.15,-.03),(.1,-.03),belly=.33,girth=.24,light=1.05),
 'turtle':b(.3,(.55,-.36),(.55,.1),(.62,.32),(.86,.5),(.93,.7),[(.55,-.64),(.53,-.74)],(.42,.24),(.42,-.44),(.3,-.55),(.24,.26),(.1,-.06),(.08,.02),low=.4,belly=.2,girth=.3,tris=5000),
 'buck':b(1.72,(.52,-.3),(.52,.12),(.56,.24),(.76,.24),(.72,.4),[(.57,-.37),(.46,-.4)],(.42,.2),(.44,-.3),(.29,-.32),(.24,.2),(.13,-.02),(.09,-.02),belly=.36,girth=.13,crown=.84,flip=1,plumb=1,tris=11000,soft=4),
 'doe':b(1.5,(.56,-.3),(.55,.12),(.6,.22),(.82,.26),(.75,.46),[(.6,-.39),(.5,-.42)],(.44,.18),(.47,-.3),(.32,-.36),(.27,.18),(.13,-.03),(.09,-.02),belly=.4,girth=.12,headx=.03,flip=1,plumb=1,soft=4),
 'otter':b(.62,(.55,-.2),(.57,.35),(.7,.5),(.92,.7),(.88,.84),[(.38,-.33),(.12,-.5),(.04,-.82,.1)],(.42,.42),(.4,-.16),(.2,-.08),(.22,.42),(.1,-.06),(.08,-.04),belly=.3,girth=.17,flip=1,light=1.35,tris=7000),
 'raccoon':b(.46,(.62,-.28),(.6,.2),(.7,.38),(.83,.53),(.7,.7),[(.76,-.4),(.66,-.58),(.36,-.64)],(.42,.26),(.45,-.3),(.28,-.24),(.28,.24),(.1,-.06),(.08,-.04),belly=.33,girth=.15,mid=-.05,light=1.25,tris=8000),
 'hare':b(.44,(.4,-.2),(.42,.1),(.55,.18),(.66,.3),(.55,.46),[(.13,-.4),(.09,-.5)],(.3,.16),(.25,-.2),(.16,-.03),(.18,.2),(.07,-.05),(.06,-.02),belly=.12,girth=.17,low=.2,tris=6000),
 'porcupine':b(.52,(.5,-.28),(.48,.2),(.53,.34),(.6,.46),(.52,.6),[(.36,-.48),(.26,-.6)],(.3,.28),(.3,-.26),(.18,-.2),(.18,.28),(.08,-.05),(.07,-.03),belly=.2,girth=.25,low=.25,flip=1,light=1.2,tris=9000,keep=.0005),
}
# Statues and other things too big for the shared library: one rigid skin each.
# In the air. The heron is the standing one with its body level, its neck folded
# back and its legs trailing, on the wings of another; the eagle keeps its body
# and is given the better head.
import numpy as np
bend=ramp=None # build.py puts these here
def _thin(p,n):p=p*[.74,1,1];return p,n
def _neck(p,n):
 on=(p[:,2]>.02)|(p[:,1]>.98)
 p,n=bend(p,n,ramp(p[:,1],1.02,1.11)*on,62,.1,1.05);return bend(p,n,ramp(p[:,1],.84,.97)*on,-44,.12,.86)
_level=lambda p,n:bend(p,n,1.,-24,0,.72)
_drop=lambda y,z=0:lambda p,n:(p-[0,y,z],n)
def _toes(p,n):return bend(p,n,ramp(-p[:,1],-.075,-.045),-72,-.035,.05)
_trail=lambda p,n:bend(p,n,1.,-83,-.03,.55)
def _wing(z,y,inner,scale):
 def f(p,n):
  p=p.copy();s=np.sign(p[:,0]);p[:,0]=s*(np.abs(p[:,0])-inner)*scale;p[:,2]=p[:,2]*scale+z;p[:,1]+=y;return p,n
 return f
heron_flying=[
 ('heron',lambda p:(p[:,1]>.5)&~((p[:,1]<.56)&(np.abs(p[:,2]+.03)<.05)),_neck,_thin,_level,_drop(.72)),
 ('heron',lambda p:(p[:,1]<.58)&(np.abs(p[:,2]+.03)<.05)|(p[:,1]<.12),_toes,_trail,_drop(.69,.07)),
 ('heronwings',lambda p:np.abs(p[:,0])>.17,_wing(-.07,.13,.12,1.06))]
def _bow(p,n):p,n=bend(p,n,ramp(p[:,1],.74,.83),58,.14,.78);return bend(p,n,1.,-68,.15,.7)
eagle_flying=[
 ('eaglewings',lambda p:~((p[:,2]>.385)&(np.abs(p[:,0])<.16))),
 ('eagleperch',lambda p:p[:,1]>.7,_bow,_drop(.735,-.185))]
STATUES={
 # Birds. Standing ones are turned to face forward; the others are laid flat, and
 # tall is their wingspan.
 'heron':dict(tall=1.22,tris=4600,px=1024,turn=-96.6,flip=1),'eagleperch':dict(tall=.92,tris=4600,px=1024,turn=-111.8,flip=1),
 'heronwings':dict(tall=1.95,turn=-.8,lay=1,root=.07),'eaglewings':dict(tall=2.2,turn=-.6,lay=1),
 'heronfly':dict(tall=1.8,tris=5200,px=1024,of=heron_flying),'eaglefly':dict(tall=2.2,tris=5200,px=1024,of=eagle_flying),
 'ferryman':dict(tall=1.,tris=26000,px=2048),'ferrywoman':dict(tall=1.,tris=26000,px=2048),
}
