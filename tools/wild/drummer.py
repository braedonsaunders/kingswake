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
 for b in [-1,1]:
  bone('ruff'+str(b),'neck',(.414*b,2.9,.77),0)
  bone('bib'+str(b),'neck',(.17*b,2.315,1.49),0)
  bone('fan'+str(b),'tail',(0,1.89,-1.29),0)
 return J,up,np.array(list(w.values())).T,list(J)

def sculpt(name):
 h=Hide(.0128,[(-1.63,1.63),(-.051,4.2),(-2.07,2.46)])
 o,s=h.oval,h.stem
 o(0,1.892,-.016,1.045,1.081,1.676,.104,-.043)
 o(0,1.991,.757,.928,1.139,1.002,.17,.24)
 o(0,2.687,.831,.581,.864,.599,.149,.2)
 o(0,3.464,1.153,.416,.407,.515,.086,.084)
 # The cornified bill is short and deep, with a slight overbite.
 h.sections([(1.404,3.431,.175,.205),(1.625,3.43,.161,.191),(1.764,3.389,.118,.163),
             (1.848,3.315,.065,.114),(1.887,3.224,.013,.046)],.027)
 o(0,3.327,1.684,.218,.016,.158,-.009,-.147)
 for b in [-1,1]:
  o(.14*b,3.477,1.682,.028,.026,.051,-.009,.18)
  o(.351*b,3.51,1.339,.112,.097,.114,-.035)
  o(.313*b,3.596,1.303,.089,.065,.239,.034,-.007)
  # The scarlet comb over the eye is a narrow serrated flap.
  for j in range(11):
   a=.16+j*.277
   o((.37-.056*cos(a))*b,3.559+.037*sin(a),1.331+.16*cos(a),.042,.047+.019*sin(j*13),.044,.021)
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
 c=mix(c,[197,42,13],fade(y,3.573,3.615)*fade(abs(z-1.34),.217,.142)*fade(X,.283,.387))
 c=mix(c,[137,101,59],fade(y,.91,.553))
 bill=fade(z-.36*X,1.481,1.598)*fade(y,3.091,3.253)
 c=mix(c,[111,82,52],bill)
 c=mix(c,[32,26,24],bill*fade(z-.29*X,1.602,1.82))
 c=mix(c,[20,12,9],bill*fade(abs(y-3.327+.147*(z-1.684)),.046,.019))
 c=mix(c,[24,15,11],fade(np.hypot(1.5*(y-3.477),z-1.682),.055,.024)*bill)
 # Broken vanes lie along the skull towards the nape.
 tuft=fade(y,3.12,3.48)*(1-bill)
 streak=np.sin(y*318+X*249+z*61+g*2+q)
 c*=1+((streak*.144+.1*np.sin(z*132+streak))*tuft)[:,None]
 return c*(1+.077*g+.109*q+.15*d)[:,None],163-68*bill+q*15,.73*shaft+.27*bar+.31*d+.33*streak*tuft

def plumage(sheets,level):
 t=Trim(sheets,level);rng=t.rng;w=sheets[0].shape[1];m=w//8
 # Sixteen patterns share the outer strip of the animal's atlas.
 # A pale band and black terminal stripe run across the spread fan.
 y,x=np.mgrid[:m//2,:m];u=(x/m-.5)*2;v=y*2/m
 for i,c in enumerate([[158,81,36],[194,123,64],[120,65,33],[224,170,106],
  [114,38,22],[155,55,27],[136,47,24],[110,61,26],
  [20,26,24],[28,33,32],[97,58,37],[192,134,77],
  [13,10,7],[82,42,15],[255,242,197],[189,33,8]]):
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
    col[np.sin(32*f+i+.13*np.sin(u*12))>.42]*=.48
    col[np.sin(32*f+i)>.954]+=[59,38,16]
    col[d>.921]=[64,25,19]
   else:
    col+=np.maximum(0,np.sin(v*11+u+i))[:,:,None]*[2,20,25]
   col*=(.87+.14*np.cos(291*f)+.086*np.sin(133*f+3*u)+.15*np.cos(2*u))[:,:,None]
   col[abs(u)<.017]+=57 if i<8 else 24
  a=w//2+i%4*m;b=w+i//4*m//2
  sheets[0][b:b+m//2,a:a+m]=np.clip(col*rng.normal(1,.092,(m//2,m,1)),0,255)
  sheets[2][b:b+m//2,a:a+m,1]=61 if i in (12,13,14) else 109 if i in (8,9) else 173
  if i in (4,5,6,7,10,11):
   # Barbs bend away from the shaft, fraying into little rafts at the tip.
   # The packed roughness channel doubles as coverage on these six vanes.
   barb=abs(u)-.34*v+.019*np.sin(14*v+3*u+i)+.011*np.sin(23*u+5*v)
   fine=np.sin(143*barb+i)+.54*np.sin(302*barb+2*i)+.37*np.cos(67*barb)
   if i in (4,5,10,11):
    # Alternate bars span a whole course, with a buff lip along the dark bar.
    phase=(v-.058*u*u)*3*pi+(i%2)*pi
    dark=fade(np.sin(phase),-.16,.32)
    col=np.broadcast_to([161.,65.,32.] if i<6 else [183.,129.,76.],(*u.shape,3))*(1-dark[:,:,None])+dark[:,:,None]*([70,32,21] if i<6 else [59,42,31])
    col+=fade(np.cos(phase),.7,.98)[:,:,None]*[53,53,45]
    col*=1+(.079*fine+.08*np.cos(3*u)+.135*np.exp(-abs(u)*68))[:,:,None]
    sheets[0][b:b+m//2,a:a+m]=np.clip(col,0,255)
   edge=np.maximum((v+.068*u*u-.78)*5,(abs(u)-.78)*7)
   coverage=np.clip(1.67-1.55*edge+.68*fine,0,1)
   if i in (4,5,10,11):
    rim=np.hypot(u/.94,np.maximum(0,v-.74)/.225)
    coverage=np.clip(.52+(1-rim)*3.2+fine*.47,0,1)
   sheets[2][b:b+m//2,a:a+m,1]=53+coverage*133
   relief=.42*fine+.76*np.exp(-abs(u)*89)+.11*np.sin(183*f)
   dy,dx=np.gradient(relief)
   normal=unit(np.stack([-dx,dy,np.ones_like(u)],axis=-1).reshape(-1,3))
   sheets[1][b:b+m//2,a:a+m]=128+normal.reshape(*u.shape,3)*126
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
  pen('fan'+str(1 if j>0 else -1) if j else 'tail',j%3,[.18*sin(a),1.85,-1.21],[r*sin(a),1.81+r*cos(a)*.91,-1.7-r*cos(a)*.55+.09*j/9],[0,.46,1],.313,True,.083)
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
   pen('ruff'+str(b),8+j%2,[b*.435,3.13-.51*a,1.159-.42*a],
    [b*(1.04+.42*sin(a*3.3)),3.39-1.426*a+.11*sin(j*12),.77-.54*a],[b*.49,.14,1],.17,True,.512)
  for j in range(8-level*2):
   pen('crest',[10,7,8][j%3],[b*.043,3.761,1.318-.061*j],
    [b*(.061+.046*j),4.374-.047*j+.102*sin(j*1.96),.959-.132*j],[.31*b,.3,1],.118,True,.641)
  if level==0:
   # Short overlapping feathers over the skull. Leave the bare comb clear.
   for j in range(10):
    for i in range(9):
     a=(i+.52+rng.uniform(-.24,.24))*.151
     l=.24+j*.229
     def spot(a,l,k):
      return [b*.414*k*sin(a)*sin(l),3.455+.413*k*cos(a),1.14+.508*k*sin(a)*cos(l)]
     if cos(l)>.23 and a>.74:continue
     pen('head',8 if a<.46 else 10,spot(a,l,.943),spot(a+.072,l+.447,1.039),[b*sin(a),cos(a),.14],.058,False,.612)
  # Glossy orbit set into a rough red comb.
  centre=np.array([.331*b,3.51,1.337]);out=unit(np.array([.927*b,.019,.36]))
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
  lens(12,.096,.067,0);lens(13,.054,.017,.054);lens(12,.038,.012,.063,.008*b,.001)
  if level<2:
   lens(14,.007,.005,.073,-.021,.023)
   for sign in [-1,1]:
    a=np.linspace(.0,pi,15)
    path=[centre+right*(.103*cos(v))+up*(sign*(.063 if sign<0 else .037)*sin(v))+out*((.052 if sign<0 else .067)*sin(v)) for v in a]
    t.pipe('head',12 if sign<0 else 15,path,[.014]*15,6)

  for j in [-1,0,1]:
   z=.754-.142*j*j;x=(.625+.364*j)*b
   t.pipe('foot'+str(b),12,[(x,.078,z-.05),(x+.055*b*j,.084,z+.058),(x+.103*b*j,.013,z+.193)],[.059,.041,.004],7-level*2)
 if level<2:
  # Follow the breast and throat ellipsoids. One third of a vane shows.
  # The rounded tip lives in coverage, freeing the old fringe triangles.
  def breast(a,y):
   r=.05
   for cy,cz,w,h,d,t0 in [(1.991,.757,.928,1.139,1.002,.24),(2.687,.831,.581,.864,.599,.2)]:
    A=cos(t0);B=sin(t0);dy=y-cy
    U=(sin(a)/w)**2+cos(a)**2*((B/h)**2+(A/d)**2)
    V=dy*cos(a)*A*B*(1/d**2-1/h**2)
    W=dy**2*((A/h)**2+(B/d)**2)-1
    r=max(r,(max(0,V*V-U*W)**.5-V)/U+(cz-.757)*cos(a))
   return np.array([r*sin(a),y,.757+r*cos(a)])
  rows,cols=(20,17) if not level else (10,10)
  for j in range(rows):
   for k in range(-cols,cols+1):
    a=(k+j%2*.5+rng.uniform(-.23,.23))*1.14/cols
    y=3.29-(1.73*j+rng.uniform(-.13,.13))/rows+.123*abs(a)+.024*sin(a*9+j*.31)
    turn=rng.uniform(-.14,.14);lift=rng.uniform(.027,.051)
    width=rng.uniform(.056,.069)*17/cols
    c=(4 if abs(a)<.36+.097*sin(j*.4)+rng.uniform(-.053,.053) and y>2.34 else 10)+j%2
    points=[];uv=[];faces=[]
    for row,q in enumerate([0,.63,1] if not level else [0,1]):
     angle=a+turn*(q-.5)*.28
     h=y-q*5.16/rows
     base=breast(angle,h)
     side=np.array([cos(angle),-turn,-sin(angle)])
     normal=unit(np.cross(side,breast(angle,h+.02)-breast(angle,h-.02)))
     for i,l in enumerate([-1,0,1] if not level else [-1,1]):
      idx=len(points);n=3-level
      points.append(base+width*l*side+normal*(.014+q*lift-.009*l*l))
      uv.append([.5625+.125*(c%4)+l*.059,.802+.05*(c//4)+q*.047])
      if i and row:faces.extend([[idx-n-1,idx,idx-n],[idx-n-1,idx-1,idx]])
    t.mesh('bib'+str(1 if a>0 else -1),c,points,faces)
    t.t[-len(points):]=uv
 return t.result()
