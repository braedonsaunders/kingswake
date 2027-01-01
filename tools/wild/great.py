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
 if e.get('hump'):
  y-=.061*fade(x,-.11,-.18)*fade(y,.91,.975)*fade(abs(z-.477),.046,.003)
  neck=np.exp(-((z-.16)/.26)**2)
  y+=.122*neck*fade(y,.66,.956)
  x*=1+.17*neck+.07*fade(y,.72,.54)
 if 'straight' in e:
  cx,cz,angle,start,end=e['straight']
  # The ox carries his chin lower than the hounds. Turn it with his skull.
  bottom,top=(.38,.528) if e.get('muzzle') else (.46,.68)
  a=np.radians(angle)*fade(z,start,end)*fade(y,bottom,top)
  c,s=np.cos(a),np.sin(a)
  def turn(v,h,k):
   u,w=v[:,0]-h,v[:,2]-k
   v[:,0],v[:,2]=h+u*c-w*s,k+w*c+u*s
  turn(p,cx,cz);turn(n,0,0)
 if e.get('muzzle'):
  # Level the bull's nose and broaden the soft pad above the lip.
  end=fade(z,.655,.78)*fade(y,.72,.645)
  x+=end*(.19*(x+.055)-.005)
  y+=end*(.24*(y-.606)-.015)
  z-=end*.015
 if e.get('torn'):
  # A bite missing from the outer edge of the near ear.
  x+=.031*fade(x,-.085,-.159)*fade(abs(y-.957),.022,0)*fade(z,.51,.57)
 if 'grade' in e:
  a,b=e['grade']
  y+=a*x+b*z;y-=y.min()
 # Meet the ground with all four feet, even on an uneven scan.
 split=(e["hip"][1]+e["shoulder"][1])*.5
 for side in (1,-1):
  for front in (1,-1):
   below=(x-e.get('mid',0))*side
   on=(below>0)&((z-split)*front>0)
   y-=y[on].min()*fade(below,0,.035)*fade(front*(z-split),0,.08)*fade(y,.32,.08)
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

def ox(p,n,c):
 x,y,z=p.T
 grain=np.random.default_rng(218).normal(size=len(x))
 # Keep cream hair around the wet nose, with a dark rim at the lip.
 r=abs(x+.056)
 pad=fade(z+.002*grain,.701,.756)*fade(y,.704,.638)
 c=mix(c,np.array([211,187,149]),pad*.67)
 c=mix(c,np.array([66,50,45]),fade(z,.744,.763)*fade(y,.677,.648))
 nostril=np.hypot(r-.046,(y-.607)*1.23)
 c=mix(c,np.array([22,13,11]),fade(nostril,.024,.012)*fade(z,.727,.759))
 hair=1-fade(y,.84,.93)*fade(z,.41,.54)
 return c*(1+grain*hair*.094)[:,None]

def horns(p):
 x,y,z=p.T
 yield 'head',fade(z,.413,.507)*fade(y,.581,.728)

# The tines and the wood caught in them have to turn as one with the skull.
def rack(p):
 x,y,z=p.T
 yield 'head',np.maximum(fade(y,.62,.71)*fade(abs(x-.06),.103,.17),fade(z,.151,.26)*fade(y,.36,.431))

def irontusk(p,n,c):
 x,y,z=p.T
 grain=np.sin(x*512-y*331+z*183)*np.cos(614*y+z*97)
 wood=fade(c[:,0]-c[:,2],18,39)
 rack=fade(abs(x-.06),.125,.17)*fade(y,.65,.72)
 iron=c.mean(1)[:,None]*[.88,.94,1.02]
 c=mix(c,iron,rack*(1-wood))
 # Three old marks cut down each palm, with a light lip on the lower edge.
 for side in (1,-1):
  u=z-(.255 if side<0 else .168)
  v=y-(.888 if side<0 else .85)+u*.58
  field=rack*(side*(x-.06)>0)*(1-wood)
  for i in (-1,0,1):
   h=u-i*.041
   d=abs(abs(h)*1.7+abs(v)-.018) if not i else np.minimum(abs(h),abs(v-i*h*.88-.005)*(1+(h*i<0)*5))
   on=field*fade(abs(v),.026,.019)*fade(abs(h),.018,.013)
   c=mix(c,np.array([37,32,26]),on*fade(d,.007,.002))
   c=mix(c,np.array([221,205,159]),on*fade(d,.0038,.0008))
 moss=fade(abs(x-.06),.175,.238)*fade(y,.794,.727)*fade(z,.41,.32)
 return mix(c,c.mean(1)[:,None]*[.87,1.08,.47],moss)*(1+grain[:,None]*.11)

# Ragged, hanging lengths of lichen. These would vanish in reduction, so add
# them to the nearest skin only and use the blank corner beside the far maps.
def lichen(sheets):
 rng=np.random.default_rng(7)
 sheet=sheets[0];h,w=sheet.shape[:2]
 sheet[w:,w//2:]=rng.uniform(.54,1.24,(h-w,w//2,1))*[81,85,46]
 roots=[(-.29,.805,.402),(-.318,.799,.417),(-.19,.847,.294),(.315,.761,.294),(.372,.833,.232),(.414,.914,.156)]
 P=[];N=[];T=[];K=[]
 for root in roots:
  for i in range(5):
   length=rng.uniform(.052,.149)
   a=rng.uniform(0,6.28)
   for j,r in enumerate([.009,.005,.0026,.0005]):
    centre=root+np.array([.014*np.sin(a+j),-j*length/3,.016*np.cos(2*a+j)])
    first=len(P)
    for k in range(3):
     t=a+k*2*np.pi/3
     normal=np.array([np.sin(t),0,np.cos(t)])
     P.append(centre+r*normal);N.append(normal);T.append([.6+k*.08,.84+j*.04])
     if j:
      b=first+k;d=first+(k+1)%3
      K.extend([[b-3,b,d],[d,d-3,b-3]])
 return np.array(P),np.array(N),np.array(T),np.array(K),['head']*len(P)

def shell(p):
 x,y,z=p.T
 # Saddle and armour move with the shell. Leave the arms free below the lip.
 roof=fade(y,.35,.52)*fade(z,.727,.602)*fade(z,-.736,-.562)
 yield 'hips',np.maximum(roof,fade(abs(z-.05),.33,.16))
 yield 'head',fade(z,.819,.938)

def snapper(p,n,c):
 x,y,z=p.T
 moss=fade(c[:,1]-c[:,0],-9,8)
 c=mix(c,c*[.71,.68,.75],moss)
 # Raised scales on the bare neck and legs. Work in three dimensions so no
 # line shows where two charts meet.
 skin=np.maximum(fade(z,.666,.74)*fade(z,1.19,1.08),fade(y,.396,.26)*fade(abs(x),.17,.29)*fade(z,-.59,-.42))
 from scipy.spatial import cKDTree
 rng=np.random.default_rng(19)
 cells=rng.uniform(p.min(0),p.max(0),(56000,3))
 d=cKDTree(cells).query(p,k=2)[0]
 c*=1+(.086-.31*fade(d[:,1]-d[:,0],.004,.0006))[:,None]*skin[:,None]
 # Oxide in the grooves between the bronze plates and lighter worn edges.
 plates=fade(abs(x),.376,.433)*fade(y,.585,.435)*fade(y,.327,.404)*fade(abs(z),.497,.334)*(1-moss)
 seam=abs(((z+.04*y+.068)%.137)-.068)
 c=mix(c,c*[.53,.57,.62],plates*fade(seam,.009,.002))
 c=mix(c,c*[1.6,1.4,1.1],plates*fade(abs(seam-.011),.005,.001))
 c*=1+np.sin(z*403+x*291-y*481)[:,None]*.062
 eye=np.hypot((y-.568)*1.17,z-1.166)
 c=mix(c,np.array([26,16,9]),fade(eye,.05,.036))
 c=mix(c,np.array([219,133,48]),fade(eye,.03,.019))
 # Wet leeches on both sides of the extended neck.
 for u,v in ((.74,.408),(.805,.466),(.763,.457)):
  dz=z-u
  d=np.hypot(dz,(y-v-.019*np.sin(65*dz))*3.8)
  c=mix(c,np.array([18,21,17]),fade(d,.048,.036))
  c=mix(c,np.array([93,96,85]),fade(d,.026,.014)*.73)
 return c

def collar(p):
 x,y,z=p.T
 yield 'neck',fade(z+.48*y,.686,.737)*fade(z+.48*y,.86,.81)
 yield 'charm',fade(y,.69,.654)*fade(z,.404,.433)*fade(abs(x),.09,.064)

def hound(p,n,c):
 x,y,z=p.T
 # A cataract catches a cold sky, with a little of the iris still visible.
 u=z-np.where(x<0,.653,.673)
 v=y-np.where(x<0,.904,.898)
 d=np.hypot(v*1.25,u)
 c=mix(c,np.array([26,23,23]),fade(d,.033,.019))
 c=mix(c,np.array([135,167,178]),fade(d,.018,.011))
 c=mix(c,np.array([208,215,211]),fade(d,.011,.004))
 c=mix(c,np.array([255,254,243]),fade(np.hypot(u-.003,v-.005),.005,.002))
 dye=fade(c[:,0]-c[:,1],6,24)*fade(abs(z+.48*y-.765),.072,.039)
 c=mix(c,c*[1.32,.79,.62],dye)
 # Pick out the old branching device on the shield.
 u=abs(x-.008);v=y-.613
 branch=np.minimum(u,np.minimum(abs(v-u*.77+.014),abs(v-u*.66-.006)))
 mark=fade(abs(v),.036,.026)*fade(u,.039,.024)*fade(z,.453,.465)
 c=mix(c,np.array([44,67,53]),mark)
 c=mix(c,np.array([191,151,83]),mark*fade(branch,.006,.001))
 hide=fade(z,.425,.194)
 return mix(c,c*[.88,.927,.96],hide)*(1+.079*np.sin(539*x+311*y+143*z+np.sin(z*257))[:,None])

def tack(p):
 x,y,z=p.T
 # The seat and blanket rock as one. Leave the shoulder plates on the arms.
 yield 'hips',fade(abs(z+.153),.275,.145)*fade(y,.184,.29)
 yield 'hips',fade(y,.476,.712)*fade(z,.153,.057)*fade(z,-.547,-.421)
 yield 'head',fade(z,.44,.562)*fade(y,.444,.571)

def barding(p,n,c):
 x,y,z=p.T
 # Pick out the cold plates from the leather and warm up the underfur.
 r,g,b=c.T
 steel=fade(c.mean(1),41,76)*fade(r-b,28,9)
 steel*=fade(y,.28,.425)
 grain=np.sin(518*x+483*y-249*z+3*np.cos(55*z))+np.sin(y*637-313*z+x*241)
 iron=c.mean(1)[:,None]*[.82,.915,1.]
 c=mix(c*[1.16,1.075,1.025]+5,iron,steel)
 for u,v in ((.241,.544),(.253,.575),(.283,.598),(.644,.736)):
  d=np.hypot((z-u)*.48,y-v-.68*(z-u)+.001*grain)
  c=mix(c,np.array([180,171,154]),fade(d,.026,0)*fade(abs(y-v-.68*(z-u)),.006,.002)*steel)
  # Mottled brown fibre on the hide, and an amber rim to the eye.
 eyes=np.hypot((y-.661)*1.2,z-.703)
 c=mix(c,np.array([18,10,6]),fade(eyes,.027,.017))
 c=mix(c,np.array([149,95,42]),fade(eyes,.016,.011))
 dust=np.random.default_rng(4).normal(0,.08,len(y))
 return c*(1+dust[:,None])

# Keep the fine scratches and hair from the painting embedded in a single-view
# scan. Use its camera on the visible skin only. The scan supplies the back.
def detail(scene,v,n,uv,maps):
 import io
 from PIL import Image
 from scipy.ndimage import maximum_filter
 from remake import sample
 view=scene.doc['extras']['assetfurnace_views']
 frame=view['frames'][0]
 im=Image.open(io.BytesIO(scene.view(frame['bufferView'])[0])).convert('RGBA')
 distance=frame['transform_matrix'][1][3]
 scale=.5/np.tan(.5*view['camera_angle_x'])
 t=.5+v[:,:2]*[scale,-scale]/(distance-v[:,2,None])
 x,y=np.clip((t*768).astype(int),0,767).T
 depth=np.full((768,768),-np.inf)
 np.maximum.at(depth,(x,y),v[:,2])
 front=fade(maximum_filter(depth,5)[x,y]-v[:,2],.048,.009)
 colour=sample(im,t)
 seen=front*fade(n[:,2],.08,.47)*colour[:,3]/255
 return mix(sample(maps['colour'],uv),colour[:,:3],seen)

def claws(sheets):
 # One row of curved tips socketed behind each pad. The roots darken to horn.
 sheet=sheets[0];h,w=sheet.shape[:2]
 sheet[w:,w//2:]=np.linspace([35,26,20],[200,171,119],h-w)[:,None]
 P=[];N=[];T=[];K=[];binding=[]
 for bone,x,z in [('ff1',.161,.37),('ff-1',-.185,.36),('bf1',.231,-.416),('bf-1',-.182,-.43)]:
  for i in range(-2,3):
   tip=z-.006*i*i
   for j,(y,dz,r) in enumerate([(.048,-.056,.014),(.041,-.013,.012),(.026,.006,.008),(.003,.015,.001)]):
    first=len(P)
    for k in range(5):
     a=k*2*np.pi/5;normal=np.array([np.cos(a),np.sin(a)*np.cos(j*.42),np.sin(a)*np.sin(j*.42)])
     P.append([x+i*(.028+.001*j),y,tip+dz]+r*normal)
     N.append(normal);T.append([.65+.04*k,.82+j*.051]);binding.append(bone)
     if j:
      b=first+k;d=first+(k+1)%5
      K.extend([[b-5,d-5,d],[d,b,b-5]])
 return np.array(P),np.array(N),np.array(T),np.array(K),binding

def underpad(p):
 # In metres, facing -Z. Pare the horn level with the tree and take
 # the projecting leather and irons back to the bear's ribs.
 x,y,z=p.T
 seat=fade(z,-.25,-.095)*fade(z,.8,.65)
 y-=seat*np.maximum(0,y-1.414)
 flank=fade(z,-.16,.01)*fade(z,.63,.48)*fade(y,.16,.34)
 x-=flank*np.sign(x)*np.maximum(0,abs(x)-.371)

def cinder(p,n,c):
 x,y,z=p.T
 grain=np.sin(553*y-376*z+110*x+4*np.cos(55*z))+np.cos(762*y-543*x-421*z)
 # Charred guard hairs, ash caught across the haunch and muzzle.
 ash=fade(y,.52,1.04)*(.33+.13*grain)*fade(z,.43,.23)
 c=mix(c,c.mean(1)[:,None]*[1.13,.91,.79]+[42,37,31],ash)
 c=mix(c,c.mean(1)[:,None]*[1.22,.91,.7],.55+0*x)
 for h,k,slope,length in ((.61,.237,1.66,.22),(.59,.18,1.81,.14),(.69,-.38,-1.24,.24),(.63,-.39,1.53,.20),(.855,.51,-1.43,.112),(.83,.54,-1.55,.086),(.47,.31,-.84,.13),(.75,.665,-.7,.075),(.65,.273,-1.3,.16)):
  d=np.abs(y-h-(z-k)*slope+.002*grain+.013*np.sin(21*z))/np.hypot(1,slope)
  ends=fade(np.hypot(y-h,z-k),length,length*.51)*fade(abs(x),.016 if k>.62 else .043,.056 if k>.62 else .105)
  c=mix(c,np.array([36,19,15]),fade(d,.021,.01)*ends)
  c=mix(c,np.array([190,144,120]),fade(d,.012,.004)*ends)
  c=mix(c,np.array([89,49,39]),fade(d,.004,.001)*ends)
 # Long brindled hackles run downhill towards the rump.
 hairs=np.sin(z*1275-420*y+314*x+6*np.sin(53*x+32*y+56*z))+np.cos(z*1453-419*y+283*x+4*np.cos(93*x+21*y+47*z))
 c=mix(c,np.array([26,19,18]),fade(z,.675,.718)*fade(y,.683,.756))
 socket=np.hypot((abs(x-.022)-.093)*.79-(z-.611)*.61,y-.835)
 c=mix(c,np.array([17,10,7]),fade(socket,.055,.016)*fade(z,.55,.59))
 wind=np.sin(83*z+15*np.sin(6*y)+11*np.sin(8*x))+np.sin(43*x+20*z)
 tufts=np.sin(z*533-210*y+100*x+9*wind)
 return c*(1+grain[:,None]*.042+hairs[:,None]*.044+tufts[:,None]*.114+wind[:,None]*.066)

def hackles(p,n,w,names,sheets,level):
 # Tufts follow the skin, including the brisket and the undersides of
 # the joints. Give each tuft the same principal bone as its root.
 rng=np.random.default_rng(178)
 sheet=sheets[0];h,W=sheet.shape[:2]
 sheet[W:,W//2:]=np.linspace([45,35,33],[146,91,57],h-W)[:,None]
 P=[];N=[];T=[];K=[];binding=[]
 x,y,z=p.T
 keep=(y>.24)&(z<.53)&((y<.57)|(z>.19)|(z<-.4))
 for j in rng.choice(np.flatnonzero(keep),[1980,650,165][level],replace=False):
  if n[j,1]>.66 or abs(n[j,0])<.1:continue
  normal=n[j]
  length=rng.uniform(.031,.073)*(1.33 if .2<z[j]<.51 else 1.)
  fall=np.array([rng.uniform(-.23,.23),-1,rng.uniform(-.79,-.16)])
  axis=np.cross(fall,normal)
  axis*=rng.uniform(.004,.012)/(np.linalg.norm(axis)+1e-5)
  root=p[j]-normal*.014
  a=len(P)
  for t,side,tone in [(0,-1,0),(0,1,.04),(.51,0,.23),(1,.13,rng.uniform(.45,.84))]:
   P.append(root+side*axis+length*(t*fall+(t*.52+(.092 if t==.51 else 0))*normal))
   N.append(normal);T.append([.73+.094*side,.81+.18*tone]);binding.append(names[np.argmax(w[j])])
  K.extend([[a,a+1,a+2],[a,a+2,a+3],[a+2,a+1,a+3]])
 return np.array(P),np.array(N),np.array(T),np.array(K),binding
