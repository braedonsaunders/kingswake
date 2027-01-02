"""Floating skins in cm. Z points to the bill, Y=0 cuts the displacement.
Length and spread ranges: https://www.allaboutbirds.org/guide/Mallard/id/
and the Common_Loon, Canada_Goose, Trumpeter_Swan and Common_Merganser accounts.
Only measurements inform the sections. The feather fields are synthesized here.
"""
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import PchipInterpolator
from herd import Hide
from brush import ease

def sculpt(name):
 swan=name=='trumpeter';goose=name=='honker';long=swan or goose
 hen=name=='henDuck';loon=name=='diver';saw=name in ('sawbill','redheadDuck')
 red=name=='redheadDuck';yard=name=='yardDuck'
 # Run a full keel below the water and carry the weight ahead of the shoulder.
 h=Hide(.196,[(-14,14),(-10,54 if long else 32),(-31,39)])
 rows=[(-23,5.9,.55,.62),(-20,4,3.9,3),(-16,3.4,6.25,5.34),
  (-9,3.2,8.2,7.3),(0,3.12,8.94,8.67),(7,3.2,8.61,8.83),
  (13,3.5,7.12,8.29),(17,4.7,5.3,6.71),(19.7,5.23,3.57,4.48),
  (21.06,5.12,1.85,2.52),(21.55,5,.12,.12)]
 if loon or saw:rows=[(z,y*.84-(.68 if loon else 0),w*.83,d*.85) for z,y,w,d in rows]
 h.sections(rows,1.32)
 if swan or goose:
  neck=[(0,6,12,6.7),(0,11,14,5.36),(0,16,15.86,3.71),(0,22,16.74,2.63),
        (0,29,15.54,2.18),(0,35,14.4,1.99),(0,40,15.8,2.02),(0,43,17.84,2.74)]
  if goose:neck=[(x,6+(y-6)*.82,z,w*.98) for x,y,z,w in neck]
  # A changing elliptical section along the whole neck. Blending each
  # short span separately leaves a bead at every bend in the silhouette.
  _,alt,axis,radius=np.array(neck).T
  curve=PchipInterpolator(alt,[axis,radius],axis=1)
  def throat(X,Y,Z):
   center,r=curve(np.clip(Y,alt[0],alt[-1]))
   return np.maximum(np.hypot(X/.953,Z-center)-r,np.maximum(alt[0]-Y,Y-alt[-1]))
  h.stamp([-8,5,4],[8,alt[-1]+1,24],throat,3.1)
  y,z,w= (44.59,20.14,3.24) if swan else (37.67,20.14,3.52)
 elif loon:
  h.stem([(0,4,11,5.7),(0,8,13,4.47),(0,12,14.1,3.72),(0,16.2,15.9,3.65)],2.35)
  y,z,w=17.43,17.83,3.93
 elif saw:
  h.stem([(0,4,11,5.68),(0,10,13,4.14),(0,14,15.4,3.3),(0,16,16,3.56)],2.6)
  y,z,w=17.2,18.53,3.6
 else:
  h.stem([(0,6,11.2,6.52),(0,11,13,4.54),(0,14,13.64,3.34),(0,17.1,14.55,3.5)],2.24)
  y,z,w=19.82,16.75,4.15
 # The occiput, brow, cheek and mandible taper at different heights.
 crown=[(-6.38,-.6,.18,.23),(-5.54,.16,2.1,2.36),(-4.06,.28,3.5,3.56),
  (-1.4,.29,4.05,4.18),(.38,.18,3.78,3.97),(2.04,-.09,3.19,3.26),
  (3.74,-.45,2.21,2.12),(4.93,-.84,.68,.92),(5.22,-.92,.08,.14)]
 if hen or name=='drake':
  # Flat forehead, full cheek behind the eye.
  crown=[(-6.04,-.86,.12,.16),(-5.44,-.32,2.03,2.41),(-4.28,.18,3.27,3.5),
   (-2.67,.34,3.9,3.91),(-.23,.22,4,3.82),(1.62,-.13,3.38,3.17),
   (3.32,-.42,2.5,2.15),(4.4,-.89,.81,.97),(4.79,-1,.09,.09)]
 h.sections([(z+a,y+b,d*w/4.05,r*(.76 if long else .83 if saw else .92)) for a,b,d,r in crown],1.75)
 if saw:
  for j in range(10):
   u=j/9
   h.stem([(0,y+2-u*3,z-2,1.54),(0,y+2.4-u*4,z-6,.86),(0,y+1.86-u*5,z-(8.8 if red else 7.16)-np.sin(j),.18)],.56)
 if loon:
  bill=[(2.5,0,2.19,1.86),(4.54,-.28,1.84,1.36),(7,-.28,1.32,.88),(9.9,-.14,.53,.379),(11.63,.083,.081,.09)]
 elif long:
  bill=[(1.8,0,2.34,2.46),(3.22,-.3,2.24,1.8),(5.32,-.98,1.68,1.22),(7.42,-1.51,1.54,.81),(8.85,-1.71,1.26,.55),(9.46,-1.93,.53,.25),(9.52,-2.04,.11,.08)]
  if goose:bill=[(a*.94,b,d,r) for a,b,d,r in bill]
 elif saw:
  bill=[(2.61,-.44,1.9,1.51),(4.47,-.72,1.18,.82),(7.5,-1.04,.65,.62),(10.71,-1.25,.49,.46),(11.06,-1.54,.23,.16)]
 else:
  bill=[(2.56,-.63,2.21,1.91),(4.22,-1.1,1.89,1.4),(6,-1.54,1.78,.86),(9.34,-1.85,1.99,.71),(10.15,-1.98,1.78,.53),(10.74,-2.02,.89,.41),(10.89,-2.12,.11,.09)]
 h.sections([(z+a,y+b,d,r) for a,b,d,r in bill],.67)
 ex,ey,ez=.896*w,y+.52,z+1.19
 # Fanned rectrices and a layer of shorter, raised uppertail coverts.
 for i in range(-5,6):
  u=abs(i/5);end=-26.7+u*u*3.68
  h.stem([(i*.93,5.39,-13,1.36),(i*.91,6.7,-21,1.02),(i*.86,7.5-u*u,end,.37)],.49)
  h.stem([(i*.92,7.25,-12,1.67),(i*.74,8.26,-19,.92),(i*.73,8.01,-23+u*2,.28)],.68)
 if name=='drake':
  for s in [-1,1]:h.stem([(s*.54,8,-19,.69),(s*.78,9.61,-21.9,.49),(s*.84,10.6,-21,.39),(s*.7,10.36,-19.85,.15)],.32)
 for s in [-1,1]:
  h.oval(ex*s,ey,ez,.54,.53,.56,.24)
  # Curving folded wing over the ribs. Distinct scalloped tertials,
  # partially covered by the rising flank at their bottom edge.
  span=.85 if loon or saw else 1.
  lift=-1.68 if loon else -1.02 if saw else 0
  for j in range(10):
   t=j/9
   a=.19+1.22*t
   dx=np.sin(a)*span;dy=np.cos(a)
   h.stem([(s*dx*7,4+7.18*dy+lift,7,1.63),
           (s*dx*8.11,4.54+7.62*dy+lift,-3,1.54),
           (s*dx*7.57,5+6.98*dy+lift,-11,1.32),
           (s*dx*5.54,6+5.17*dy+lift,-18,1.08),
           (s*dx*3.8,7.36+2.26*dy+lift,-23.8+t*2.14,.31)],.66)
  # Tertials fold forward over the dark flight feathers.
  for j in range(6):
   a=.52+j*.182
   h.stem([(s*np.sin(a)*span*8,5+np.cos(a)*6.72+lift,4.6,1.32),
           (s*np.sin(a)*span*8.81,5.4+np.cos(a)*7+lift,-4,1.21),
           (s*np.sin(a)*span*8.11,6+np.cos(a)*6+lift,-10,.79),
           (s*np.sin(a)*span*7.3,6+np.cos(a)*5.6+lift,-14.6+.56*j,.17)],.36)
  for j in range(8):
   u=j/7
   h.stem([(s*7.61*span,2.81+lift,9-17*u,1.21),
    (s*(8.96-.76*u)*span,4.12+lift,4.2-17*u,1.27),
    (s*(9.25-2.76*u)*span,6.5+lift,-1.1-17*u,.25)],.73)
  if yard:
   h.stem([(4*s,-1,1,2.54),(4*s,-4.72,-1,1.17),(4*s,-8,.8,.74)],1.24)
   h.oval(4*s,-8.47,3.2,2.41,.43,3.45,.36)
   for i in [-1,0,1]:h.stem([(4*s,-8,.8,.72),(s*(4+2.32*i),-8.52,7-abs(i)*1.17,.36)],.43)
 def paint(p,n,c):
  X,Y,Z=p.T;A=abs(X);U=Z-z;V=Y-y
  rng=np.random.default_rng(665)
  noise=lambda q:map_coordinates(rng.normal(size=(55,55,55)),q,order=1,mode='grid-wrap')
  fuzz=noise(np.array([X,Y,Z*.44])*9);grain=noise(p.T*1.36)
  # Individual vanes: offset rows along the surface angle, then curve
  # their trailing edges and draw the shaft and the fine barbs.
  row=np.arctan2(A,Y-3.63)*5.9+.061*grain+.12*np.sin(Z*.49)
  u=row%1-.5;v=(Z*.329+.48*(np.floor(row)%2)-u*u*1.86+.035*grain)%1
  rim=ease(v,.71,.92)*ease(v,1,.92)
  quill=ease(abs(u),.051,.015)
  feather=(Y>1)&(Z<10-abs(Y-5)*.21)&(Y<14)
  vane=(.21*rim-.24*ease(v,.91,1)+.15*quill+.053*np.sin(119*v-51*abs(u)))*feather
  C=np.empty_like(p)
  def dye(test,tone):C[test]=tone
  dark=[31,33,34];white=[227,223,207]
  edge=.14*grain+.054*fuzz
  barb=.47*rim-.58*(v<.31)+.38*grain
  top=(Y+edge>5.53-.121*Z+.017*Z**2+barb)&(Z<8-.076*(Y-7)**2+barb)
  tip=Z<-16.36-.51*(Y-5)-.06*(Y-4)**2+.48*np.sin(Y*1.45)+edge+.54*barb
  if swan or yard:
   dye(True,[231,229,220] if swan else [220,210,187])
   C*=1-.061*ease(Y,3,-3)[:,None]
   if yard:
    dye(top&(Y<9+edge+1.42*np.cos(X))&(A>5)&(v<.75),[192,171,142])
    dye((Y<-5+edge)&(A>1.26),[185,81,13])
  elif goose:
   dye(True,[147,126,101]);dye(top,[88,75,63]);dye(tip,dark)
   dye((Y<1.28+.014*np.minimum(0,Z)**2+edge+.39*barb)&(Z<9.2+.78*barb-.19*Y)|(Z<-14.2+.42*(5-Y)+barb)&(Y<6+edge),white)
   dye((Y>11.3-.18*(Z-13)+edge)&(Z>6),[30,29,29])
   dye((V<-.16-.19*(U-.24)**2+edge)&(V>-4.09+edge)&(U>-4.36-.59*V+edge)&(U<2.15+V*.41+edge),white)
   vane+=.12*rim*feather
  elif loon:
   dye(True,[22,31,37])
   dye((Y<1.85+3.62*ease(Z,1,16)+edge)&(Y<6.43+edge),white)
   dye((Y>11+edge+.052*(Z-13)**2)&(Y<13.5+.31*np.sin(Z)+edge)&(A>2.31)&(np.cos(6.4*Z+.61*Y)>.02),white)
   dye((Y>7.41+edge)&(Y<8.82+edge)&(Z>15)&(np.cos(7*X+.6*Y)>.02),white)
   dye(feather&(Y>2.2)&(Z<4)&(u*u*1.4+(v-.47)**2<.113-.069*ease(row,4,9)),[218,216,197])
  elif saw:
   dye(True,[218,214,205] if red else [242,228,204]);dye(top,[101,98,94] if red else [35,40,44])
   dye((Y>10.6+.14*(Z-12)+edge)&(Z>6),[119,62,36] if red else [20,44,37])
   dye((Y>5+edge-.13*Z)&(Y<8.19-.13*Z+barb)&(A>5.97)&(Z<1.4-.85*(Y-5)+barb)&(Z>-15+barb),white)
   if red:dye((V<-2.1+edge)&(U>-.91)&(V>-5),white)
  elif hen:
   dye(True,[160,121,81])
   dye(feather&(v<.67+edge)&(abs(u)<.34-v*.17+.097*grain),[96,65,41])
   dye((Y<11)&(Z>7)&(np.sin(X*3+grain*2)*np.cos(Y*3)>.33),[112,75,46])
   dye((Z>10.9)&(V>-5)&(abs(V-.46+U*.076)<.47+edge),[74,48,31])
   dye((Z>8)&(V>2.84-.062*U+edge),[96,64,41])
   dye((Z>10)&(V<-.5)&(V>-4.7)&(U>-.3),[196,160,110])
  else:
   dye(True,[180,174,159]);dye(top,[112,99,83]);dye(tip,[37,35,33])
   dye((Z>6.82+.25*(Y-6)+.51*grain+1.59*np.sin(Y*.37))&(Y<14.5),[111,58,38])
   dye((Z>8)&(Y>13.59-.12*(Z-14)+edge),white)
   dye((Z>8)&(Y>14.36-.12*(Z-14)+edge),[21,64,49])
   dye((Z<-15.48+.17*(Y-6)+barb)&(Y<5.91+.096*(-Z-16)**2+edge),white)
  if hen or name=='drake':
   patch=(Y>6.24-.07*Z+edge)&(Y<8.19-.121*Z+edge)&(A>7.19+.122*(-Z-8))
   dye(patch&(Z>-14+edge-.46*Y)&(Z<-3.1+edge-.24*Y),white)
   dye(patch&(Z>-13.3+edge)&(Z<-3.64+edge-.24*Y),dark)
   dye(patch&(Z>-12.8+edge)&(Z<-4.34+edge-.24*Y),[47,57,100])
  beak=(U>3.27-.38*V-.17*A+edge*.24)&(V>-3.2)&(V<.58-.103*U)
  if long:beak=(U>2.26-.26*V+edge*.32)&(V>-3.03)&(V<1.65)
  if loon:beak=(U>3.75+.7*V+edge*.21)&(V>-2.43)&(V<1.78)
  dye(beak,[35,36,35] if long or loon else [168,51,26] if saw else [196,102,33] if hen or yard else [196,152,54])
  if hen:dye(beak&(V>-.96-.051*U),[71,59,41])
  line=V+.179*U+.24 if not loon else V+.47-.025*U
  dye(beak&((abs(line)<.083)|(U>bill[-1][0]-.72)),[40,33,28])
  dye(beak&(np.hypot((U-5)*.57,line-.59)<.195),[21,18,17])
  eye=np.hypot(V-.52,U-1.19)
  mask=(A>ex-1)&(eye<.71)
  dye(mask,[129,94,55] if not long else [64,59,49]);dye(mask&(eye<.57),[115,27,20] if loon else [24,20,15])
  dye(mask&(eye<.39),[8,8,7]);dye(mask&(np.hypot(V-.73,U-1.4)<.136),[219,216,194])
  gloss=mask|beak
  tint=1+(.081*fuzz+.052*grain+vane)*np.where(gloss,.17,.84 if swan else 1)
  return C*tint[:,None],np.where(mask,24,np.where(beak,91,187)),np.where(gloss,.01*fuzz,.111*fuzz+.54*vane+.018*grain)
 p,n,k=h.surface()
 if yard:p[:,1]+=8.89
 def pigment(p,n,c):
  return paint(p-[0,8.89,0] if yard else p,n,c)
 return p,n,k,dict(tall=.01,px=1024,tris=6100 if not yard else 4200,rough=24,crease=121),pigment
