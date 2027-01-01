"""A cock grouse at full display. Metres, bill towards positive Z."""
from math import sin,cos,pi
import numpy as np
from herd import Hide
from oldwood import Trim
from hollows import finish,grain
from great import fade,mix
from remake import unit

def bind(p):
 x,y,z=p.T
 J={};up={};w={}
 def bone(k,parent,at,weight):
  if parent:
   weight=w[parent]*weight;w[parent]-=weight
  w[k]=weight;J[k]=np.array(at);up[k]=parent
 bone('hips',None,(0,1.6,0),np.ones(len(x)))
 bone('tail','hips',(0,1.91,-1.22),fade(z,-.94,-1.59))
 for s in [-1,1]:
  k=str(s)
  bone('leg'+k,'hips',(.553*s,1.47,.03),fade(y,1.48,.84)*fade(s*x,.04,.42))
  bone('foot'+k,'leg'+k,(.623*s,.18,.063),fade(y,.51,.21))
  bone('wing'+k,'hips',(.783*s,2.29,.485),fade(s*x,.86,1.227)*fade(y,1.21,1.65))
 bone('neck','hips',(0,2.18,.58),fade(y,1.98,2.99)*fade(z,-.41,.44))
 bone('head','neck',(0,3.16,1.03),fade(y,2.96,3.33))
 bone('jaw','head',(0,3.408,1.475),fade(z,1.44,1.92)*fade(y,3.408,3.298))
 bone('crest','head',(0,3.77,1.041),0)
 return J,up,np.array(list(w.values())).T,list(J)

def sculpt(name):
 h=Hide(.0128,[(-1.63,1.63),(-.051,4.2),(-2.07,2.46)])
 o,s=h.oval,h.stem
 o(0,1.892,-.016,1.045,1.081,1.676,.104,-.043)
 o(0,1.991,.757,.928,1.139,1.002,.17,.24)
 o(0,2.687,.831,.627,.942,.646,.183,.2)
 o(0,3.464,1.153,.494,.487,.587,.115,.164)
 # The cornified bill is short and deep, with a slight overbite.
 h.sections([(1.397,3.435,.352,.267),(1.693,3.452,.263,.204),(1.91,3.443,.16,.151),
             (2.046,3.407,.074,.105),(2.111,3.301,.008,.019)],.039)
 o(0,3.355,1.851,.361,.023,.331,-.012,-.056)
 for b in [-1,1]:
  o(.227*b,3.509,1.812,.046,.041,.107,-.013,.18)
  o(.411*b,3.51,1.374,.119,.103,.124,-.031)
  # The scarlet comb over the eye is a narrow serrated flap.
  for j in range(11):
   a=.16+j*.277
   o((.411-.074*cos(a))*b,3.523+.094*sin(a),1.363+.144*cos(a),.047,.061+.017*sin(j*13),.044,.021)
  o(.996*b,2.018,-.108,.414,.644,1.244,.071,.208)
  o(.57*b,1.299,.12,.431,.681,.537,.084,-.252)
  s([(.557*b,1.333,.153,.318),(.592*b,.718,-.34,.153),(.621*b,.159,.081,.105)],.042)
  o(.614*b,.158,.127,.181,.132,.193,.042)
  for j in range(10):
   o(.622*b,.21+.048*j,.062-.035*j,.115,.034,.133,.016,-.56)
  for j in range(-1,2):
   toe=[((.61+.087*j)*b,.146,.137,.079),((.633+.228*j)*b,.107,.398-.054*j*j,.072),
        ((.625+.364*j)*b,.078,.754-.142*j*j,.056)]
   s(toe,.021)
   for i in range(4):
    f=i/4;a,c=toe[1],toe[2]
    o(a[0]+(c[0]-a[0])*f,.145-.031*f,a[2]+(c[2]-a[2])*f,.065,.031,.052,.012)
  s([(.606*b,.121,.032,.088),(.599*b,.071,-.265,.051)],.028)
 def relief(p):
  x,y,z=p.T
  return (.014*grain(p,6,10)+.006*grain(p,32,11))*fade(y,.53,1.11)*fade(y,3.5,2.69)
 return *finish(h,relief),dict(tall=1,tris=19400,px=2048,rough=53,bind=bind,dress=plumage,
   swell=lambda p:1+.78*fade(p[:,1],2.91,3.39)),paint

def paint(p,n,c):
 x,y,z=p.T;X=abs(x);g=grain(p,4.1,30);q=grain(p,15.4,11);d=grain(p,67,42)
 # Pale shafts, dark chevrons, barred flanks and a buff line through the eye.
 u=x*5+z*3.9+.34*g
 v=y*6+.13*q+.29*g
 shaft=abs((u+np.floor(v)*.5)%1-.5)
 bar=np.sin((v+.73*shaft)*6.28)
 c[:]=[67,38,24]
 c=mix(c,[186,115,61],fade(bar+.46*q,-.43,.62))
 c=mix(c,[234,202,143],fade(shaft,.126,.041)*fade(bar,-.92,.27))
 c=mix(c,[50,39,29],fade(y,2.07,2.89))
 mask=y+.23*(z-1.28)+.056*g+.019*q+.014*d
 c=mix(c,[174,123,65],fade(abs(mask-3.73),.102,.024)+fade(abs(mask-3.28),.124,.046))
 c=mix(c,[21,17,14],fade(np.hypot(y-3.504,z-1.382),.274,.158))
 c=mix(c,[197,42,13],fade(y,3.538,3.594)*fade(abs(z-1.34),.217,.142)*fade(X,.283,.387))
 c=mix(c,[137,101,59],fade(y,.91,.553))
 bill=fade(z-.36*X,1.427,1.602)*fade(y,3.091,3.253)
 c=mix(c,[111,82,52],bill)
 c=mix(c,[32,26,24],bill*fade(z-.29*X,1.81,2.051))
 c=mix(c,[20,12,9],bill*fade(abs(y-3.355+.055*(z-1.85)),.046,.019))
 c=mix(c,[24,15,11],fade(np.hypot(1.5*(y-3.509),z-1.81),.084,.045)*bill)
 return c*(1+.077*g+.109*q+.15*d)[:,None],163-68*bill+q*15,.73*shaft+.27*bar+.31*d

def plumage(sheets,level):
 t=Trim(sheets,level);rng=t.rng;w=sheets[0].shape[1];m=w//8
 # Sixteen patterns share the outer strip of the animal's atlas.
 # A pale band and black terminal stripe run across the spread fan.
 y,x=np.mgrid[:m//2,:m];u=(x/m-.5)*2;v=y*2/m
 for i,c in enumerate([[158,81,36],[194,123,64],[120,65,33],[224,170,106],
  [126,27,17],[191,44,18],[156,40,16],[110,61,26],
  [20,26,24],[28,33,32],[97,58,37],[192,134,77],
  [13,10,7],[148,74,19],[255,242,197],[189,33,8]]):
  col=np.tile(np.array(c,dtype=float),(m//2,m,1))
  if i<12:
   f=v-.12*abs(u)+.054*np.sin(v*6.28+i)+.021*u
   d=v+.017*np.sin(8*u+i)+.05*abs(u)+rng.normal(0,.018,u.shape)
   if i<4:
    col[np.sin(56*d+i)>.41]=[75,39,20]
    col[(d>.692)&(d<.865)]=[31,23,20]
    col[d>=.865]=[232,198,143]
   elif i in (7,10,11):
    col[np.sin(f*19.4+i)>.32]=[47,31,24]
    col[abs(d-.81-.05*np.cos(4*u+i))<.051]=[190,149,96]
   elif i<7:
    col[np.sin(28*d+i)>.67]*=.71
    col[d>.921]=[64,25,19]
   else:
    col+=np.maximum(0,np.sin(v*11+u+i))[:,:,None]*[2,20,25]
   col*=(.87+.14*np.cos(291*f)+.086*np.sin(133*f+3*u)+.15*np.cos(2*u))[:,:,None]
   col[abs(u)<.017]+=57 if i<8 else 24
  a=w//2+i%4*m;b=w+i//4*m//2
  sheets[0][b:b+m//2,a:a+m]=np.clip(col*rng.normal(1,.092,(m//2,m,1)),0,255)
  sheets[2][b:b+m//2,a:a+m,1]=61 if i in (12,13,14) else 109 if i in (8,9) else 173
 def pen(bone,c,start,end,n,width,quill=False,point=.3):
  # Cambered vanes. One torn edge. Large feathers show both faces.
  a=np.array(start);d=np.array(end)-a;side=unit(np.cross(d,n));up=unit(np.cross(side,d))
  p=[];uv=[];f=[];large=quill and level==0
  cols=7 if large else 5 if not level else 3
  split=int(rng.integers(1,cols-1))
  bend=rng.uniform(-.26,.26)
  rows=[0,.27,.53,.72,.88,.96,1] if large else [0,.47,.83,1] if level<2 else [0,.61,1]
  for j,q in enumerate(rows):
   for i,l in enumerate(np.linspace(-1,1,cols)):
    r=q*(1-q**4*(.078*l*l+.017*l+(.086 if i==split and rng.uniform()>.52 else 0)))
    v=l*(.31+.81*sin(q*pi*.77)**.69-point*q**8)
    k=len(p)
    p.append(a+r*d+width*((v+bend*q*q)*side+(.47*sin(pi*q)-.31*l*l+.046*(i==cols//2))*up))
    uv.append([.5625+.125*(c%4)+l*.057,.802+.05*(c//4)+r*.046])
    if i and j:f.extend([[k-cols-1,k-cols,k],[k-cols-1,k,k-1]])
  # The cross product of width and length points along the face normal.
  t.mesh(bone,c,p,f);t.t[-len(p):]=uv
  if quill:
   t.mesh(bone,c,p,[a[::-1] for a in f]);t.t[-len(p):]=uv
 for j in range(-9,10):
  a=j*.156
  r=3.07-.45*(j/9)**2+rng.uniform(-.073,.077)
  pen('tail',j%3,[.18*sin(a),1.85,-1.21],[r*sin(a),1.81+r*cos(a)*.91,-1.7-r*cos(a)*.55+.09*j/9],[0,.46,1],.313,True,.083)
 for b in [-1,1]:
  wing='wing'+str(b)
  # Heavy flight feathers trail the downstroke, red inside a barred border.
  for j in range(13):
   k=j/12
   pen(wing,7 if j in [0,1,12] else 4+j%3,[b*(.94+.25*k),2.16+.22*k,.68-1.18*k],
    [b*(3.68-2.28*k**1.78),.531+.49*k,.354-3.26*k],[b*.619,.726,.47],.255,True,.505)
  for row in range(3-level):
   for j in range(13):
    a=j/12
    pen(wing,[7,10,11,5][(j+row*3)%4],[b*(.76+.16*row),2.56+.035*row,.74-1.61*a],
     [b*(2.51-.41*row-.975*a),1.53+.31*row+.16*a+rng.uniform(-.08,.06),.686-2.63*a],[.64*b,.67,.32],.213)
  # Collar of green-black feathers framing the resonating throat.
  for j in range(21-6*level):
   a=j/(20-6*level)
   pen('neck',8+j%2,[b*.435,3.13-.51*a,1.159-.42*a],
    [b*(1.04+.42*sin(a*3.3)),3.39-1.426*a+.11*sin(j*12),.77-.54*a],[b*.49,.14,1],.17,True,.512)
  for j in range(8-level*2):
   pen('crest',[10,7,8][j%3],[b*.043,3.761,1.318-.061*j],
    [b*(.061+.046*j),4.374-.047*j+.102*sin(j*1.96),.959-.132*j],[.31*b,.3,1],.118,True,.641)
  # Glossy orbit set into a rough red comb.
  centre=np.array([.405*b,3.51,1.372]);out=np.array([.849*b,.069,.524])
  right=unit(np.cross([0.,1.,0.],out));up=np.cross(out,right)
  def lens(c,r,h,offset,dx=0,dy=0):
   p=[];f=[];m=[22,12,6][level]
   for j in range(7-level*2):
    a=j*pi/(6.01-2*level)+.005
    for i in range(m):
     k=len(p);l=j*m+(i+1)%m;v=2*pi*i/m
     p.append(centre+out*(offset+h*cos(a))+right*(dx+r*sin(a)*cos(v))+up*(dy+r*sin(a)*sin(v)))
     if j:f.extend([[k-m,k,l-m],[l-m,k,l]])
   t.mesh('head',c,p,f)
  lens(12,.103,.071,0);lens(13,.054,.02,.057);lens(12,.041,.012,.07)
  if level<2:
   lens(14,.007,.005,.08,-.021,.023)
   for sign in [-1,1]:
    a=np.linspace(.0,pi,15)
    path=[centre+right*(.103*cos(v))+up*(sign*(.071 if sign<0 else .052)*sin(v))+out*((.052 if sign<0 else .067)*sin(v)) for v in a]
    t.pipe('head',12 if sign<0 else 15,path,[.014]*15,6)

  for j in [-1,0,1]:
   z=.754-.142*j*j;x=(.625+.364*j)*b
   t.pipe('foot'+str(b),12,[(x,.078,z-.05),(x+.055*b*j,.084,z+.058),(x+.103*b*j,.013,z+.193)],[.059,.041,.004],7-level*2)
 if level<2:
  # Lay the breast in overlapping courses, with a red throat down the middle.
  for j in range(10-level*4):
   for k in range(-8,9):
    a=(k+j%2*.5)*.143+rng.uniform(-.029,.029)
    y=3.184-j*(.189+.12*level)+rng.uniform(-.051,.051)+.147*abs(a)
    w=.58+.377*fade(y,2.96,2.3)
    def place(h,r):
     radius=max(.02,1-((h-2.01)/1.21)**2)**.5
     return [r*w*sin(a)*max(.55,radius),h,.807+r*max(.601 if h>2 else 0,radius)*cos(a)]
    color=4+(k+j*13)%3 if abs(a)<.33+.21*sin(j*.78)+rng.uniform(-.11,.11) and y>2.24 else int(rng.choice([10,11,7]))
    pen('neck' if y>2.71 else 'hips',color,place(y,.938),place(y-rng.uniform(.34,.419),.998+rng.uniform(.01,.081)),[sin(a),.14,cos(a)],rng.uniform(.113,.174))
 return t.result()
