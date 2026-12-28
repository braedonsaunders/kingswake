#!/usr/bin/env python3
"""Cut plants out of blue-screen pictures and lay them out for the game.

 build.py <work dir> <gltfpack> <pictures dir> [tree portraits.png]

sprays.ktx2 holds sixteen boughs, each layered out of dozens of small twigs so
its leaves come out life-size on a three metre card. herbs.ktx2 holds thirty-two
plants seen from the side. portraits.ktx2 is drawn from the finished trees by
bake.mjs. All of them are stored foot first, because v is zero at the root."""
import json,math,struct,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
work,packer,src=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3])
root=Path(__file__).resolve().parents[2];out=root/'public/forest';out.mkdir(parents=True,exist_ok=True)
sys.argv=[sys.argv[0]]
def cut(name,seed):
 """Straight-alpha cutout as float rgb + a, cropped to the plant."""
 im=np.asarray(Image.open(src/f'{name}_{seed}.png').convert('RGB')).astype(float)
 r,g,b=im[...,0],im[...,1],im[...,2];key=b-np.maximum(r,g)
 rim=np.ones(key.shape,bool);rim[24:-24,24:-24]=False
 # The backdrop shades towards its corners, so fit a plane to its rim.
 yy,xx=np.mgrid[:im.shape[0],:im.shape[1]]/float(im.shape[0]);A=np.c_[np.ones(rim.sum()),xx[rim],yy[rim]]
 full=np.c_[np.ones(xx.size),xx.ravel(),yy.ravel()]
 plate=np.dstack([(full@np.linalg.lstsq(A,im[...,c][rim],rcond=None)[0]).reshape(xx.shape) for c in range(3)])
 depth=(plate[...,2]-np.maximum(plate[...,0],plate[...,1])).clip(40)
 a=1-((key-4)/(depth*.72)).clip(0,1)
 c=(im-(1-a[...,None])*plate)/np.maximum(a[...,None],.12)
 # The backdrop also tints fine leaves. Hold their blue to what the solid
 # middle of the plant shows.
 top=np.maximum(c[...,0],c[...,1]);core=nd.binary_erosion(a>.97,iterations=3)
 if core.sum()>400:
  limit=min(.95 if name in ('h07','h11','blueberry','juniper','pickerel') else .56,np.median((c[...,2]/np.maximum(top,8))[core])*1.12)
  # White and pink petals keep their own blue. Leaves are greener than red.
  petal=(name[0]=='g')&(c[...,0]>c[...,1]*.97)&(top>110)
  c[...,2]=np.minimum(c[...,2],top*np.where(petal,.97,limit))
 c=c.clip(0,255)
 # The painter likes its greens louder than a real wood.
 grey=(c*[.3,.59,.11]).sum(2,keepdims=True);c=grey+(c-grey)*(1.12 if name in ('oak','larch','jack') else .95 if name in ('h06','h07') else .86 if name[0]=='g' else .8)
 solid=a>.8;near=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True)
 c=np.where(a[...,None]>.55,c,c[near[0],near[1]])
 lab,n=nd.label(nd.binary_dilation(a>.4,iterations=5));big=1+np.argmax(nd.sum(a>.4,lab,range(1,n+1)))
 a=a*(lab==big);ys,xs=np.where(a>.3)
 y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
 return np.dstack([c,a*255])[y0:y1,x0:x1]
def picture(a):return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
def fill(a):
 """Push plant colour out under the transparent part, for clean mipmaps."""
 solid=a[...,3]>150
 if not solid.any():return a
 near=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True)
 a[...,:3]=np.where(solid[...,None],a[...,:3],a[...,:3][near[0],near[1]]);return a

def bough(name,seeds,rng,size=1024,limbs=9,dense=1.,scale=.13,droop=.0,wood=(74,56,42),tone=1.,bare=.12,shape=1.5,angle=50,gaps=0):
 """A branch from the foot of the tile to its tip, dressed twig by twig, with
 air left between its side shoots."""
 S=size;twigs=[]
 for k in seeds:
  t=cut(name,k)
  if gaps:
   # See between the leaves where the picture only has shade.
   lum=nd.gaussian_filter(t[...,:3].max(2),1);lo,hi=np.percentile(lum[t[...,3]>200],[gaps*.5,gaps]);t[...,3]*=np.clip((lum-lo)/(hi-lo),0,1)
  twigs.append(picture(t))
 canvas=Image.new('RGBA',(S,S),(0,0,0,0));jobs=[];rng0=rng.random()*6
 from PIL import ImageDraw
 d=ImageDraw.Draw(canvas)
 def stem(p,q,w0,w1,sag=0):
  n=20
  def at(t):return p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+4*sag*t*(1-t)
  for i in range(n):
   t=i/n;w=w0+(w1-w0)*t;k=.7+.4*rng.random();d.line([*at(t),*at(min(1,t+1.3/n))],fill=tuple(int(c*k) for c in wood)+(255,),width=max(1,int(w)))
  return at
 mid=S/2;foot,tip=S-2,S*(.06+scale*.8)
 def spine(t):return mid+S*.03*(math.sin(t*4.2+rng0)-math.sin(rng0)),foot+(tip-foot)*t
 for i in range(12):stem(spine(i/12),spine((i+1)/12),S*.015*(1-i/13),S*.015*(1-(i+1)/13))
 room=S*(.488-scale*.62)
 def dress(at,length,a,t,lone):
  if not twigs:
   for j in range(int(length/(S*.05))):
    u=.2+.75*rng.random();x,y=at(u);b=a+(1 if j%2 else -1)*(.5+.6*rng.random());l=S*(.05+.09*rng.random())*(1.1-u);stem((x,y),(x+math.sin(b)*l,y-math.cos(b)*l),S*.0032,S*.0012)
   return
  n=max(2,int(dense*length/(S*scale*.3)))
  for j in range(n+1):
   u=(j+.5*rng.random())/n
   if u<bare or not lone and u<.25:continue
   x,y=at(min(1,u));side=1 if j%2 else -1
   jobs.append((t*.5+u*.5,x,y,a+side*(.95-.7*u)*(.6+.6*rng.random()),(.72+.4*rng.random())*(1.08-.3*u)))
 for i in range(limbs*2):
  t=.1+.86*(i//2+.55*rng.random()+(i%2)*.4)/(limbs+.3);side=1 if i%2 else -1;x,y=spine(t)
  reach=room*(1-.86*t**shape)*(.74+.3*rng.random() if shape<2 else .42+.62*rng.random());a=math.radians(angle+14*rng.random()-14*t)*side
  q=(x+math.sin(a)*reach/abs(math.sin(math.radians(angle)))*.86,max(S*scale*.8,y-math.cos(a)*reach*(1-droop)))
  q=(min(S*.988-S*scale*.6,max(S*.012+S*scale*.6,q[0])),q[1]);at=stem((x,y),q,S*.0065*(1-.5*t),S*.002,S*.012*rng.random())
  L=math.hypot(q[0]-x,q[1]-y);way=math.atan2(q[0]-x,y-q[1]);dress(at,L,way,t,True)
  # Side shoots fork off the longer limbs.
  for j in range(int(L/(S*.095))):
   u=.3+.6*(j+rng.random())/max(1,int(L/(S*.095)));o=at(u);b=way+(1 if j%2 else -1)*(.6+.35*rng.random());l=L*(.36+.2*rng.random())*(1.1-.6*u)
   e=(o[0]+math.sin(b)*l,o[1]-math.cos(b)*l)
   if not S*scale*.6<e[0]<S*(1-scale*.6) or e[1]<S*scale*.8:continue
   dress(stem(o,e,S*.003,S*.0015),l,b,t+.05,False)
 for j in range(9 if twigs else 0):t=.6+.4*j/8;x,y=spine(t);jobs.append((t+.15,x,y,(rng.random()-.5)*1.3,.8+.3*rng.random()))
 # Lowest and innermost first; every twig shades what it lies on.
 for depth,x,y,a,k in sorted(jobs,key=lambda j:j[0]+rng.random()*.35):
  tw=twigs[int(rng.random()*len(twigs))];h=int(S*scale*k);w=max(4,int(tw.width*h/tw.height))
  im=tw.resize((w,h),Image.LANCZOS)
  if rng.random()<.5:im=im.transpose(Image.FLIP_LEFT_RIGHT)
  # Seen at a slant, a twig is foreshortened one way or the other.
  if rng.random()<.6:im=im.resize((max(3,int(w*(.45+.55*rng.random()))),h),Image.LANCZOS);w=im.width
  pad=int(math.hypot(w,h))+2;hold=Image.new('RGBA',(pad*2,pad*2),(0,0,0,0));hold.paste(im,(pad-w//2,pad-h+int(h*.06)))
  hold=hold.rotate(-math.degrees(a),Image.BICUBIC);p=np.asarray(hold).astype(float)
  p[...,:3]*=tone*(.6+.5*depth)*(.78+.4*rng.random());hold=picture(p);at=(int(x-pad),int(y-pad))
  dark=Image.new('RGBA',hold.size,(0,0,0,0));dark.putalpha(hold.getchannel('A').filter(ImageFilter.GaussianBlur(S*.005)).point(lambda v:int(v*.5)))
  keep=canvas.getchannel('A')
  for layer,dy in ((dark,int(S*.006)),(hold,0)):
   canvas.alpha_composite(layer,(max(0,at[0]),max(0,at[1]+dy)),(max(0,-at[0]),max(0,-at[1]-dy)))
   if layer is dark:canvas.putalpha(keep)
 a=np.asarray(canvas).astype(float);m=5;a[:m]=0;a[:,:m]=0;a[:,-m:]=0
 return fill(a)
def ktx(png,name,quality='9'):
 raw=png.read_bytes();tri=struct.pack('<9f',0,0,0,1,0,0,0,1,0)+struct.pack('<6f',0,0,1,0,0,1)
 doc={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'TEXCOORD_0':1},'material':0}]}],
  'materials':[{'alphaMode':'MASK','pbrMetallicRoughness':{'baseColorTexture':{'index':0}}}],'textures':[{'source':0}],'images':[{'mimeType':'image/png','bufferView':2}],
  'accessors':[{'bufferView':0,'componentType':5126,'count':3,'type':'VEC3','min':[0,0,0],'max':[1,1,0]},{'bufferView':1,'componentType':5126,'count':3,'type':'VEC2'}],
  'bufferViews':[{'buffer':0,'byteLength':36},{'buffer':0,'byteOffset':36,'byteLength':24},{'buffer':0,'byteOffset':60,'byteLength':len(raw)}],'buffers':[{'byteLength':60+len(raw)}]}
 j=json.dumps(doc).encode();j+=b' '*(-len(j)%4);b=tri+raw;b+=b'\0'*(-len(b)%4);s,d=work/'f.in.glb',work/'f.out.glb'
 s.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
 subprocess.run([packer,'-i',str(s),'-o',str(d),'-tc','-tq',quality,'-tj','6','-kv','-km'],check=True,stdout=subprocess.DEVNULL)
 d=d.read_bytes();n=struct.unpack_from('<I',d,12)[0];g=json.loads(d[20:20+n]);v=g['bufferViews'][g['images'][0]['bufferView']];at=28+n+v.get('byteOffset',0)
 (out/(name+'.ktx2')).write_bytes(d[at:at+v['byteLength']]);print(name,v['byteLength']>>10,'KB',flush=True)
import os
part=os.environ.get('PART','sprays,herbs,portraits').split(',')
if 'sprays' in part:
 rng=np.random.default_rng(11);sheet=np.zeros((4096,4096,4))
 plan=[('pine_a',dict(scale=.082,limbs=12,dense=.62,tone=1.15)),('birch_a',dict(scale=.088,limbs=12,dense=.6,wood=(96,84,70),shape=2.2,gaps=22)),('maple_a',dict(scale=.098,limbs=12,dense=.6,shape=2.2,gaps=14)),('spruce_a',dict(scale=.062,limbs=16,dense=.7,droop=.15,tone=1.55)),
  ('pine_b',dict(scale=.085,limbs=11,dense=.6,tone=1.05)),('birch_b',dict(scale=.088,limbs=12,dense=.6,wood=(96,84,70),shape=2.2,gaps=22)),('maple_b',dict(scale=.098,limbs=12,dense=.58,shape=2.2,gaps=14)),('fir_b',dict(scale=.06,limbs=16,dense=.72,tone=1.02)),
  ('jack',dict(scale=.085,limbs=9,dense=.6,tone=1.42,shape=1.3)),('aspen',dict(scale=.09,limbs=12,dense=.72,wood=(118,116,96),shape=2.2)),('oak',dict(scale=.088,limbs=12,dense=.6,tone=1.7,shape=2.2)),('cedar',dict(scale=.08,limbs=15,dense=.66,droop=.08,wood=(96,66,48))),
  ('redpine',dict(scale=.12,limbs=9,dense=.5,tone=1.18,wood=(128,78,48),bare=.3)),('snag',dict(limbs=8,wood=(128,122,114))),('elm',dict(scale=.085,limbs=14,dense=.62,shape=2.2)),('larch',dict(scale=.075,limbs=15,dense=.66,tone=1.62,wood=(98,74,54)))]
 for i,(n,o) in enumerate(plan):
  t=bough(n,() if n=='snag' else (1,2,3) if i<8 else (1,2),rng,**o);Image.fromarray(t.clip(0,255).astype(np.uint8),'RGBA').save(work/f'bough_{n}.png')
  x,y=(i%4)*1024,(i>>2)*1024;sheet[y:y+1024,x:x+1024]=t[::-1]
 picture(sheet).save(work/'sprays.png');ktx(work/'sprays.png','sprays')
if 'herbs' in part:
 sheet=np.zeros((4096,2048,4));pick=dict(h05=2,h07=1,sedge=1,hay=1)
 more='cattail bulrush wildrice sedge pickerel leather blueberry juniper sweetgale hay oats buckwheat joepye dogwood cotton ferns'.split()
 for i in range(32):
  n=f'h{i:02d}' if i<16 else more[i-16];a=cut(n,pick.get(n,1));h,w=a.shape[:2];k=min(496/w,504/h);im=picture(a).resize((max(1,int(w*k)),max(1,int(h*k))),Image.LANCZOS)
  t=Image.new('RGBA',(512,512),(0,0,0,0));t.paste(im,((512-im.width)//2,511-im.height));t=np.asarray(t).astype(float)
  # Ferns and flowers stand on long bare stalks. Sink them.
  if i in (4,5,6,7,8,9,11,19,21,22,24,27,31):
   cutoff={4:.1,5:.14,6:.04,7:.1,8:.07,9:.07,11:.06,19:.13,21:.12,22:.3,24:.13,27:.18,31:.3}[i];s=int(512*cutoff);t=np.vstack([np.zeros((s,512,4)),t[:-s]])
  if i in (0,1,2,3,12,13):
   # A photographed tuft is a hedge. Open the dark gaps between its blades,
   # and round it off so that neighbours do not join up into a wall.
   lum=nd.gaussian_filter(t[...,:3].max(2),.7);on=t[...,3]>200;lo,hi=np.percentile(lum[on],[30,55]);up=np.linspace(1,0,512)[:,None]
   t[...,3]*=np.clip((lum-lo)/(hi-lo)+.5*up,0,1)**1.3
   wob=nd.gaussian_filter1d(np.random.default_rng(i).random(512),9);wob=(wob-wob.min())/np.ptp(wob)
   for x in range(512):
    k=int(512*((.34 if i<12 else .22)*abs(x/256-1)**1.8+.13*wob[x]));t[:,x]=np.vstack([np.zeros((k,4)),t[:512-k,x]])
   t[...,:3]*=np.array([1.16,1.0,.9]) if i in (0,3,12,13) else 1
  if i==19:t[...,:3]*=np.array([1.05,1.,.8])
  t[:3]=0;t[:,:3]=0;t[:,-3:]=0
  x,y=(i%4)*512,(i>>2)*512;sheet[y:y+512,x:x+512]=fill(t)[::-1]
 picture(sheet).save(work/'herbs.png');ktx(work/'herbs.png','herbs')
if 'garden' in part:
 # Sixteen garden plants: twelve seen from the side, two of which hang from
 # the top of their picture, then boughs of linden, cherry, box and rowan.
 rng=np.random.default_rng(5);sheet=np.zeros((2048,2048,4));bare={0:.3,1:.3,2:.26,3:.12,4:.24,5:.14,8:.14,10:.2,11:.32}
 for i in range(12):
  a=cut(f'g{i:02d}',2 if i in (0,1,4,5,10) else 1);a=a[:int(len(a)*(1-bare.get(i,0)))];h,w=a.shape[:2]
  k=min(496/w,504/h);im=picture(a).resize((max(1,int(w*k)),max(1,int(h*k))),Image.LANCZOS);t=Image.new('RGBA',(512,512),(0,0,0,0))
  t.paste(im,((512-im.width)//2,0 if i in (6,7) else 512-im.height));t=np.asarray(t).astype(float);t[:,:3]=0;t[:,-3:]=0
  if i in (6,7):t=t[::-1]
  t[:3]=0;x,y=(i%4)*512,(i>>2)*512;sheet[y:y+512,x:x+512]=fill(t)[::-1]
 for i,(n,o) in enumerate([('g12',dict(scale=.27,limbs=8,dense=1.9,bare=.05,wood=(86,74,58),shape=2.2)),('g13',dict(scale=.3,limbs=6,dense=1.,wood=(70,52,46),shape=2.2)),
   ('g14',dict(scale=.22,limbs=9,dense=2.,bare=.04,wood=(80,70,50),shape=2.6,tone=1.25)),('g15',dict(scale=.3,limbs=8,dense=1.8,bare=.05,wood=(84,70,56),shape=2.2))]):
  t=bough(n,(1,2),rng,size=1024,**o);t=np.asarray(picture(t).resize((512,512),Image.LANCZOS)).astype(float);sheet[1536:,i*512:i*512+512]=fill(t)[::-1]
 picture(sheet).save(work/'garden.png');ktx(work/'garden.png','garden')
if 'portraits' in part and (work/'tree0.png').exists():
 # Two rows of eight single trees at the top of v, two of four groves below.
 sheet=np.zeros((3072,4096,4))
 def lay(name,x,y,w,h):
  t=np.asarray(Image.open(work/f'{name}.png').convert('RGBA').resize((w,h),Image.BOX)).astype(float);t[:3]=0;t[:,:3]=0;t[:,-3:]=0
  sheet[y:y+h,x:x+w]=fill(t.copy())[::-1]
 for i in range(16):lay(f'tree{i}',(i%8)*512,2048-(i>>3)*1024,512,1024)
 for i in range(8):lay(f'grove{i}',(i%4)*1024,512-(i>>2)*512,1024,512)
 picture(sheet).save(work/'portraits.png');ktx(work/'portraits.png','portraits')
if 'crowns' in part:
 # Sixteen kinds across, then two sides by four heights down, from crowns.mjs.
 for kind,size in (('c',4096),('n',2048)):
  a=np.asarray(Image.open(work/f'crown.{kind}.png').convert('RGBA')).astype(float);sheet=np.zeros_like(a)
  if kind=='n':a[...,3]=np.asarray(Image.open(work/'crown.c.png').convert('RGBA'))[...,3]
  for i in range(16):
   for j in range(8):
    t=a[j*512:j*512+512,i*512:i*512+512].copy();t[:3]=0;t[-3:]=0;t[:,:3]=0;t[:,-3:]=0
    if kind=='c':sheet[j*512:j*512+512,i*512:i*512+512]=fill(t)[::-1]
    else:
     # The normals are filled the same way, then need no cut-out of their own.
     t=fill(t);t[...,3]=255;sheet[j*512:j*512+512,i*512:i*512+512]=t[::-1]
  im=picture(sheet)
  if size!=4096:im=im.resize((size*2,size),Image.BOX)
  im.save(work/f'crowns.{kind}.png');ktx(work/f'crowns.{kind}.png',f'crowns.{kind}')
