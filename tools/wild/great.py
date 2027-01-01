"""Final fitting and colour for the great beasts, before the three skins are baked."""
import numpy as np

def fade(x,a,b):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)

def mix(a,b,t):
 return a+(b-a)*t[:,None]

def fit(p,n,e):
 # Turn a head caught looking our way back onto the line of the spine.
 x,y,z=p.T
 if 'straight' in e:
  cx,cz,angle,start,end=e['straight']
  a=np.radians(angle)*fade(z,start,end)*fade(y,.46,.68)
  c,s=np.cos(a),np.sin(a)
  def turn(v,h,k):
   u,w=v[:,0]-h,v[:,2]-k
   v[:,0],v[:,2]=h+u*c-w*s,k+w*c+u*s
  turn(p,cx,cz);turn(n,0,0)
  # A bite missing from the outer edge of the near ear.
  x+=.031*fade(x,-.085,-.159)*fade(abs(y-.957),.022,0)*fade(z,.51,.57)
 # Meet the ground with all four feet, even on an uneven scan.
 for side in (1,-1):
  for front in (1,-1):
   below=(x-e.get('mid',0))*side
   on=(below>0)&(z*front>0)
   y-=y[on].min()*fade(below,0,.035)*fade(front*z,0,.08)*fade(y,.32,.08)
 return p,n

def redthroat(p,n,c):
 x,y,z=p.T
 # Long guard hairs break up the line between the bib and the grey ruff.
 grain=np.sin(347*x+582*y-311*z+4*np.sin(82*z))+np.sin(702*y-284*z+542*x+5*np.cos(57*y))
 bib=fade(y,.31,.51)*fade(y,.73,.64)*fade(z+.018*grain,.23,.41)*fade(n[:,1],.6,-.17)*fade(z,.738,.59)*fade(abs(x+.023),.205,.097)
 c=mix(c,c.mean(1)[:,None]*[1.69,.68,.34],bib)
 c=mix(c,c.mean(1)[:,None]*[1.06,1.03,1.],fade(z,.665,.761))
 eye=np.hypot((abs(x+.012)-.084)*.84-(z-.654)*.56,(y-.794)*1.55)
 spot=fade(z,.62,.64)*fade(z,.694,.674)
 c=mix(c,np.array([17,11,7]),fade(eye,.035,.018)*spot)
 c=mix(c,np.array([202,131,49]),fade(eye,.017,.012)*spot)
 # Healed cuts through the coat over the shoulder and ribs.
 for h,k,slope,length in ((.69,.18,1.8,.102),(.7,.14,1.95,.059),(.593,-.215,.72,.087)):
  d=np.abs(y-h-(z-k)*slope+.002*grain+.011*np.sin(22*z))/np.hypot(1,slope)
  ends=fade(np.hypot(y-h,z-k),length,length*.38)*fade(x,-.1,-.16)
  c=mix(c,np.array([65,38,28]),fade(d,.014,.005)*ends)
  c=mix(c,np.array([174,137,118]),fade(d,.006,.002)*ends)
 return c*(1+grain[:,None]*.092)
