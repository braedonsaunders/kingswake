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
 split('head','hips',[0,0,.9],fade(z,.57,1.21))
 if name=='ironjaw':split('jaw','head',[0,-.04,1.335],fade(y,-.034,-.085)*fade(z,1.24,1.5))
 for s in [-1,1]:
  split('fin'+str(s),'hips',[s*.188,-.13,.58],fade(s*x,.19,.32)*fade(y,0,-.16)*fade(z,-.15,.24))
 return joints,parents,np.array(weights).T

def sculpt(name):
 if name=='drowned':return guardian()
 pike=name=='ironjaw'
 h=Hide(.006,[(-.72,.72),(-.7,.74),(-2.18,2.09)])
 oval,stem=h.oval,h.stem
 body=[(-1.54,.012,.017,.046),(-1.33,.01,.061,.094),(-.89,0,.11,.162),(-.39,0,.163,.23),(.26,-.01,.207,.298),(.77,.008,.208,.278),(1.05,.025,.197,.244)]
 if pike:body.extend([(1.29,.034,.166,.198),(1.55,.03,.146,.106),(1.84,-.004,.151,.066),(1.922,-.016,.121,.053),(1.948,-.034,.021,.018)])
 else:body.extend([(1.31,.006,.192,.193),(1.55,-.037,.149,.133),(1.85,-.086,.091,.069),(1.998,-.079,.01,.01)])
 h.sections(body,.02)
 # A membrane stretched over diverging rays. The upper lobe carries the backbone in a sturgeon.
 def fan(base,edge,r):
  shape=PchipInterpolator(np.linspace(0,1,len(edge)),edge)
  for i,t in enumerate(np.linspace(0,1,44)):
   a=np.array(base[0])*(1-t)+np.array(base[1])*t
   b=shape(t);rr=r*(1 if i%4==0 else .78)
   stem([(*a,r*1.55),(*(.46*a+.54*b),rr),(*b,rr*.7)],.003)
 fan([(0,-.05,-1.29),(0,.05,-1.29)],[(0,-.405,-1.97),(0,-.254,-1.97),(0,-.05,-1.82),(0,.08,-1.83),(0,.26,-1.99),(0,.405 if pike else .49,-2.03)],.018)
 for s in [-1,1]:
  fan([(0,s*.1,-.54),(0,s*.088,-1.04)],[(0,s*.33,-.86),(0,s*.417,-1.14),(0,s*.34,-1.26),(0,s*.13,-1.17)],.013)
  if not pike:break
 for s in [-1,1]:
  for u,k in [(.78,1),(-.22,.68)]:
   fan([(s*.147*k,-.145,u),(s*.1*k,-.14,u-.11)],[(s*.52*k,-.253,u-.36),(s*.455*k,-.29,u-.44),(s*.21*k,-.28,u-.4),(s*.103*k,-.205,u-.23)],.014)
  # Operculum and the seam where its edge lifts away from the body.
  oval(.151*s,.014,1.038,.084,.207,.211,.016,.23)
  stem([(s*.12,.204,1.07,.019),(s*.202,.141,.97,.021),(s*.232,.05,.95,.022),(s*.214,-.08,1.03,.019),(s*.14,-.16,1.16,.012)],.007)
  eye=(.16,.105,1.453) if pike else (.181,.031,1.396)
  a,b,c=eye
  oval(a*s,b,c,.042,.052,.054,.007)
  stem([(s*(a-.022),b+.062,c-.113,.031),(s*a,b+.05,c,.028),(s*(a-.022),b+.013,c+.076,.015)],.009)
  if pike:
   stem([(s*.159,-.064,1.14,.082),(s*.136,-.192,1.65,.061),(s*.118,-.18,1.92,.048),(s*.04,-.147,1.976,.04)],.014)
   for j in range(10):
    z=1.51+j*.044
    stem([(s*.129,-.181,z,.018),(s*.126,-.105+.027*np.sin(j*4),z-.021,.006)],.003)
  else:
   for x in [.04,.098]:
    stem([(s*x,-.143,1.7,.015),(s*x,-.21,1.68,.012),(s*x*1.3,-.279,1.61,.006)],.003)
 if pike:
  oval(0,-.205,1.668,.14,.04,.30,.013,-.06)
  for s in [-1,1]:
   oval(s*.104,.032,1.837,.031,.027,.043,-.002)
   for j in range(7):
    z=1.54+j*.053
    stem([(s*.092,-.036,z,.02),(s*.086,-.103+.014*np.sin(j*4),z-.014,.004)],.003)
 else:
  oval(0,-.206,1.37,.12,.032,.061,.009)
  oval(0,-.232,1.38,.084,.022,.028,-.001)
  fan([(0,.14,-.55),(0,.136,-.91)],[(0,.42,-1.19),(0,.32,-1.22),(0,.18,-1.11)],.016)
 # A row of keeled scutes, lighter along the lateral line.
 profile=PchipInterpolator(np.array(body)[:,0],np.array(body)[:,1:])
 for z in np.arange(-1.19,.91,.134 if pike else .128):
  m,w,d=profile(z);r=.55+.45*w/.2
  if z>-.64:
   oval(0,m+d,z,.08*r,.042*r,.108,.006,-.35)
  for s in (-1,1):
   for a in ([.63,-.01] if pike else [.08,-.79]):
    u=s*w*np.cos(a);v=m+d*np.sin(a)
    oval(u,v,z,.033*r,.069*r,.095,.007,.34)
    stem([(u,v,z+.073,.022*r),(u+s*.048*r,v+.014,z-.043,.016*r),(u+s*.046*r,v+.027,z-.091,.004)],.005)
 def paint(p,n,col):
  x,y,z=p.T;x=abs(x)
  noise=np.sin(61*y+8*np.sin(z*17))+np.cos(52*z+np.sin(x*56)*3)
  grain=np.sin(243*x+519*y-373*z)+np.sin(701*z+309*x+84*y)
  spots=np.sin(49*y+np.sin(12*z)*2)+np.sin(27*z+3*np.sin(y*17))
  colour=mix(np.array([45,61,42] if pike else [22,51,66]),np.array([141,137,66] if pike else [80,117,128]),fade(y,.27,-.07))
  if pike:colour=mix(colour,[205,189,95],fade(spots+noise*.23,.71,1.28)*fade(z,1.46,.96))
  colour=mix(colour,[210,192,145],fade(y+noise*.009,-.06,-.213))
  m,w,d=profile(z.clip(-1.42,1.11)).T
  scute=fade(np.hypot(x/w,(y-m)/d),1.02,1.15)*fade(z,1.01,.86)*fade(z,-1.36,-1.17)
  seam=np.cos(2*np.pi*(z+.03*np.sin(23*y))/(.134 if pike else .128))
  iron=np.array([98,103,91] if pike else [171,165,137])*(1+.18*seam+.1*noise+.25*n[:,1])[:,None]
  colour=mix(colour,iron,scute)
  colour=mix(colour,[26,31,25],fade(abs(z-1+.36*y+.005*noise),.036,.006)*fade(x,.178,.213))
  colour=mix(colour,[46,40,33],fade(abs(y+.02-.015*np.sin(z*7)),.045,.028)*fade(z,1.33,1.6)*fade(x,.11,.147))
  fin=fade(z,-1.34,-1.61)+fade(abs(y),.19,.32)*fade(z,-.62,-.91)*fade(z,-1.41,-1.31)+fade(x,.195,.331)
  rays=np.sin(92*np.arctan2(y,-z-1.32))+np.sin(55*x-62*z)
  colour=mix(colour,np.array([149,76,39] if pike else [54,77,87])*(1+.16*rays[:,None]),fin.clip(0,1))
  if pike:
   colour=mix(colour,[78,23,18],fade(abs(y+.116),.057,.021)*fade(z,1.34,1.61))
   colour=mix(colour,[237,216,174],((y<-.062)&(y>-.153)&(z>1.49)&(x>.061)&(x<.145)&(abs(n[:,1])<.72))*1.)
   for i in range(3):
    colour=mix(colour,[201,153,115],fade(abs(z-.672-.068*i-.56*y+.004*noise),.017,.005)*fade(y,-.09,.09))
  spot=np.hypot(y-b,z-c)
  for size,rgb in [(.061,[16,16,12]),(.041,[192,128,30]),(.027,[7,9,8])]:
   colour=mix(colour,rgb,fade(spot,size,size-.007))
  colour=mix(colour,[255,251,210],fade(np.hypot(y-b-.015,z-c-.014),.014,.003))
  colour=mix(colour,[25,27,16],fade(np.hypot(y-.029,z-1.84),.037,.014)*fade(x,.08,.104))
  return colour*(1+grain*.068+noise*.052)[:,None]
 return *h.surface(),dict(tall=2.956 if pike else .992,tris=16500 if pike else 11500,px=1024,keep=.00002),paint
