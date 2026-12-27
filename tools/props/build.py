#!/usr/bin/env python3
"""Pack scanned, generated and drawn props into one library for the game.

 build.py <work dir> <gltfpack> <scans dir> <generated dir> <fish pictures dir> <surface scans dir>

public/props/props.bin holds every model in three levels of detail, src/library.js
says where each one starts, and the colour and normal sheets beside them are
KTX2 pictures of 2048 and 1024 pixels shared by the whole library. A vertex
is 20 bytes: position (3 x int16 over the model's own box), sheet number, normal
(3 x int8), metalness, uv (2 x uint16), glow and a spare."""
import glob,hashlib,io,json,math,os,struct,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
from catalogue import SCANS,MADE,FISH
from remake import remake,coarser
from forged import FORGED,forge
import shipyard
from gloves import fist,palm,sleeve
from scene import Scene,simplify,setup
work,packer,scans,made,fish,skins=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]),Path(sys.argv[4]),Path(sys.argv[5]),sys.argv[6]
root=Path(__file__).resolve().parents[2];out=root/'public/props';out.mkdir(parents=True,exist_ok=True)
SHEET=2048
setup(work,packer,scans)
# Shelf packing by falling size. Every tile is a power of two and lands on a
# multiple of itself, so block compression and mip levels never mix tiles.
free=[]
def tile(px):
 best=None
 for i,(s,x,y,size) in enumerate(free):
  if size>=px and (best is None or size<free[best][3]):best=i
 if best is None:
  s=max([f[0] for f in used],default=-1)+1;free.append((s,0,0,SHEET));used.append((s,));best=len(free)-1
 s,x,y,size=free.pop(best)
 while size>px:
  size//=2;free.extend([(s,x+size,y,size),(s,x,y+size,size),(s,x+size,y+size,size)])
 return s,x,y
used=[]
colours,normals={},{}
def paint(m,px):
 """Copy one material into the sheets and say where it went."""
 s,x,y=tile(px)
 if s not in colours:
  colours[s]=np.zeros((SHEET,SHEET,4),np.uint8);colours[s][...,3]=200
  normals[s]=np.full((SHEET//2,SHEET//2,4),128,np.uint8)
 size=(px,px)
 c=np.asarray((m['colour'] or Image.new('RGB',(4,4),'white')).resize(size,Image.LANCZOS)).astype(float)/255
 c=c**2.2*np.array(m['factor'][:3])
 orm=np.asarray(m['orm'].resize(size,Image.LANCZOS)).astype(float)/255 if m['orm'] else np.ones((px,px,3))
 if m['occluded'] and m['orm']:c=c*(.4+.6*orm[...,:1])
 rough=np.clip(orm[...,1]*m['rough'],0,1)
 colours[s][y:y+px,x:x+px]=np.dstack([np.clip(c,0,1)**(1/2.2)*255+.5,rough*255]).astype(np.uint8)
 h=px//2
 n=np.asarray((m['normal'] or Image.new('RGB',(4,4),(128,128,255))).resize((h,h),Image.LANCZOS))
 normals[s][y//2:y//2+h,x//2:x//2+h]=np.dstack([n[...,0]]*3+[n[...,1]])
 return dict(sheet=s,x=x,y=y,px=px,metal=np.asarray(orm[...,2])*m['metal'])

blob=bytearray();index=[];book={};count=0
def add(name,groups,mats,tris,px,glow=(),shine=None,solid=False,near=False):
 """groups: [(v,n,uv,k)] with one entry per material in mats"""
 global count
 low=np.min([g[0].min(0) for g in groups if len(g[0])],0);high=np.max([g[0].max(0) for g in groups if len(g[0])],0)
 spots=[paint(m,px) if not m.get('spot') else m['spot'] for m in mats]
 for m,s in zip(mats,spots):m['spot']=s
 levels=[]
 if tris==1<<30:tris=sum(len(g[3]) for g in groups)
 fine=simplify(groups,tris)
 for m in mats:m['glow']=any(w in m['name'].lower() for w in glow)
 for level,want in enumerate((tris,max(420,tris//3),max(110,tris//11))):
  start=len(index);total=sum(len(g[3]) for g in fine)
  if level and near:levels.append(levels[0]);continue
  # Small models serve twice. Clean scans keep their own pictures as long as
  # they can; anything else gets a small picture of its own.
  if level and total<=want*1.45:levels.append(levels[-1]);continue
  gs,ms,spots_=(simplify(fine,want,error=.012*level*level),mats,spots) if level and not solid else (fine,mats,spots)
  if level and sum(len(g[3]) for g in gs)>want*1.6:
   small=max(64,px>>level);g,c,b,o=coarser(fine,mats,want,small,cache=work,tag=name,solid=(64,34)[level-1] if solid else 0)
   m=dict(name='far',colour=c,normal=b,orm=o,factor=(1,1,1),rough=1,metal=1,occluded=False);gs,ms,spots_=[g],[m],[paint(m,small)];far_=True
  else:far_=False
  for g,m,s in zip(gs,ms,spots_):
   v,n,uv,k=g
   if not len(k):continue
   q=np.round((v-low)/np.maximum(high-low,1e-6)*65535-32768).clip(-32768,32767).astype(np.int16)
   lo=np.floor(uv.min(0)+1e-4)if (uv.max(0)-uv.min(0)<=1.002).all() else 0
   w=uv-lo;w=w if (w.min()>=-.01 and w.max()<=1.01) else w%1.
   at=(np.clip(w,0,1)*(s['px']-1)).astype(int)
   metal=(s['metal'][at[:,1],at[:,0]]*127).astype(np.int8)
   inset=1.5/s['px'];w=np.clip(w,inset,1-inset)
   t=((np.array([s['x'],s['y']])+w*s['px'])/SHEET*65535).astype(np.uint16)
   nn=np.round(n/np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))*127).astype(np.int8)
   rec=np.zeros(len(v),dtype=[('p','<i2',3),('s','<u2'),('n','i1',3),('m','i1'),('t','<u2',2),('g','<u2'),('z','<u2')])
   rec['p']=q;rec['s']=s['sheet'];rec['n']=nn;rec['m']=metal;rec['t']=t
   rec['g']=65535*m['glow'] if not far_ else np.asarray(m['orm'])[at[:,1],at[:,0],0].astype(int)*257
   if shine:
    # A lit glass: the part of the model between two heights, near its axis.
    h=(v-low)/(high-low)-[.5,0,.5];rec['g'][(h[:,1]>shine[0])&(h[:,1]<shine[1])&(np.hypot(h[:,0],h[:,2])<shine[2])]=65535
   blob.extend(rec.tobytes());index.extend((k.ravel()+count).tolist());count+=len(v)
  levels.append([start,len(index)-start])
 book[name]={'low':[round(float(x),4) for x in low],'high':[round(float(x),4) for x in high],'lods':levels}
 print(f'{name:14}',*[l[1]//3 for l in levels],'tris',' '.join('%.2f'%x for x in high-low),flush=True)

def settle(parts,scale=1.,turn=0,tip=None,ground=True):
 v=np.vstack([p[2] for p in parts]);R=np.eye(3)
 if tip:
  a=math.radians(tip[1]);c,s=math.cos(a),math.sin(a)
  R={'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[tip[0]]
 a=math.radians(turn);R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])@R
 w=v@R.T*scale;lo,hi=w.min(0),w.max(0);o=np.array([(lo[0]+hi[0])/2,lo[1] if ground else (lo[1]+hi[1])/2,(lo[2]+hi[2])/2])
 return [(p[0],p[1],p[2]@R.T*scale-o,p[3]@R.T,p[4],p[5]) for p in parts]
def level(parts):
 """How far to tip a model back so that it stands on its flat base"""
 v=np.vstack([p[2] for p in parts]);k=np.vstack([p[5]+sum(len(q[2]) for q in parts[:i]) for i,p in enumerate(parts)])
 n=np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]);area=np.linalg.norm(n,axis=1)/2;n/=np.maximum(area[:,None]*2,1e-12);c=v[k].mean(1)
 def score(d):
  t=np.radians(d);C,S=np.cos(t),np.sin(t);y=c[:,1]*C-c[:,2]*S;ny=n[:,1]*C-n[:,2]*S;z=c[:,1]*S+c[:,2]*C
  on=(y<y.min()+.02*np.ptp(y))&(ny<-.9);return (area[on]*(-ny[on]-.9)*10).sum()/(np.ptp(c[:,0])*np.ptp(z))
 best=max(np.arange(-38,13,1.),key=score);best=max(np.arange(best-1,best+1.01,.2),key=score);s=score(best)
 return (best,s) if s>.09 else (-24,s)
def gather(parts):
 order=[];g={}
 for _,m,v,n,uv,k in parts:
  if m not in g:g[m]=(v,n,uv,k);order.append(m)
  else:
   o=g[m];g[m]=(np.vstack([o[0],v]),np.vstack([o[1],n]),np.vstack([o[2],uv]),np.vstack([o[3],k+len(o[0])]))
 return order,[g[m] for m in order]

cache={}
for name,e in sorted(SCANS.items(),key=lambda e:-e[1].get('px',512)):
 src=e['from']
 if src not in cache:cache[src]=(Scene(Path(glob.glob(str(scans/src/'*.gltf'))[0])),{})
 scene,mats=cache[src]
 parts=scene.parts(e.get('nodes'))
 drop=e.get('drop',())
 parts=[p for p in parts if not any(d in scene.doc['materials'][p[1]].get('name','').lower() or d in p[0].lower() for d in drop)]
 parts=settle(parts,e.get('scale',1.),e.get('turn',0),e.get('tip'),e.get('ground',True))
 if 'height' in e:
  h=max(p[2][:,1].max() for p in parts);parts=[(a,b,v*e['height']/h,n,u,k) for a,b,v,n,u,k in parts]
 order,groups=gather(parts)
 for m in order:mats.setdefault(m,scene.maps(m))
 add(name,groups,[mats[m] for m in order],e.get('tris',1200),e.get('px',512),glow=e.get('glow',()),solid=e.get('solid',False))
for name,e in sorted(MADE.items(),key=lambda e:-e[1].get('px',512)):
 p=made/(e.get('from',name)+'.glb')
 if not p.exists():print('missing',name);continue
 scene=Scene(p);parts=scene.parts();lean,sure=(e['level'],1) if 'level' in e else level(parts);print('%8.1f %.2f'%(lean,sure),end=' ')
 parts=settle(settle(parts,1.,0,('x',lean)),1.,e.get('turn',0),e.get('tip'),e.get('ground',True))
 box=np.vstack([q[2] for q in parts]);size=box.max(0)-box.min(0)
 k=e['size']/size['xyz'.index(e['axis'])] if 'axis' in e else e['size']/size.max()
 parts=[(a,b,v*k,n,u,i) for a,b,v,n,u,i in parts]
 order,((v,n,uv,q),)=gather(parts);m=scene.maps(order[0]);px=e.get('px',512)
 g,c,b,o=remake(v,n,uv,q,m['colour'],m['orm'],e.get('tris',1200),px,e.get('crease',48),e.get('keep',.0015),cache=work,tag=name)
 m.update(colour=c,normal=b,orm=o,occluded=False);print(len(g[3]),end=' ')
 add(name,[g],[m],1<<30,px,glow=e.get('glow',()),shine=e.get('shine'))

# The player's hands are only ever seen from arm's length.
g,m=fist(made/'fist.glb',8000,1024,work);add('glove',[g],[m],1<<30,1024,near=True)
poses,m=palm(made/'palm.glb',7000,1024,work)
for name,g in poses.items():add('glove'+name,[g],[m],1<<30,1024,near=True)
arm=sleeve(made/'bracer.glb',1024,work);add('sleeve',[g for gs,_ in arm for g in gs],[m for gs,m in arm for g in gs],1<<30,1024,near=True)

for name in FORGED:
 groups,mats,px=forge(name,skins);add(name,groups,mats,1<<30,px,glow=('glow',))

def inflate(path,length):
 """A fish photographed side on becomes a mirrored, swollen shell."""
 from scipy import ndimage as nd
 from scipy.spatial import Delaunay
 im=np.asarray(Image.open(path).convert('RGB')).astype(float)
 blue=im[...,2]-np.maximum(im[...,0],im[...,1])
 mask=nd.binary_opening(blue<38,iterations=2);lab,n=nd.label(mask)
 mask=nd.binary_fill_holes(lab==1+np.argmax(nd.sum(mask,lab,range(1,n+1))))
 ys,xs=np.where(mask);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
 mask=mask[y0:y1,x0:x1];im=im[y0:y1,x0:x1];H,W=mask.shape
 im[...,2]=np.minimum(im[...,2],np.maximum(im[...,0],im[...,1])*1.06)
 solid=nd.binary_erosion(mask,iterations=3)
 near=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True);im=im[near[0],near[1]]
 deep=nd.distance_transform_edt(np.pad(mask,1))[1:-1,1:-1].max()
 q=int(deep)+2;body=nd.binary_opening(np.pad(mask,q),structure=disk(max(2,int(deep*.42))))[q:-q,q:-q]
 lab,n=nd.label(body);body=lab==1+np.argmax(nd.sum(body,lab,range(1,n+1)))
 cols=np.where(body.any(0))[0];top=np.array([np.argmax(body[:,c]) for c in cols]);bot=np.array([H-np.argmax(body[::-1,c]) for c in cols])
 top=nd.gaussian_filter1d(top.astype(float),W/60);bot=nd.gaussian_filter1d(bot.astype(float),W/60)
 mid,half=(top+bot)/2,(bot-top)/2
 def thick(x,y):
  c=np.interp(x,cols,mid);h=np.interp(x,cols,half,left=0,right=0)
  ends=np.minimum(1,np.minimum((x-cols[0])/(.05*W),(cols[-1]-x)/(.09*W)).clip(0)**.5)
  return .54*h*np.sqrt(np.clip(1-((y-c)/np.maximum(h,1))**2,0,1))*ends
 # Contour points, then a grid inside it.
 edge=mask&~nd.binary_erosion(mask);pts=[]
 ey,ex=np.where(edge);order=np.random.default_rng(3).permutation(len(ex));grid=np.zeros((H//7+2,W//7+2),bool)
 for i in order:
  a,b=ey[i]//7,ex[i]//7
  if not grid[a,b]:grid[a,b]=True;pts.append((ex[i],ey[i],1))
 step=W/46
 for j,y in enumerate(np.arange(step/3,H,step*.62)):
  for x in np.arange((j%2)*step/2,W,step):
   if solid[min(H-1,int(y)),min(W-1,int(x))]:pts.append((x,y,0))
 p=np.array(pts,float);tri=Delaunay(p[:,:2]).simplices
 cx,cy=p[tri,0].mean(1).astype(int),p[tri,1].mean(1).astype(int);tri=tri[mask[cy.clip(0,H-1),cx.clip(0,W-1)]]
 z=np.maximum(thick(p[:,0],p[:,1]),1.2);z[p[:,2]>0]=0
 k=length/W;V=np.c_[(p[:,0]-W/2)*k,(H/2-p[:,1])*k,z*k];e1=V[tri[:,1]]-V[tri[:,0]];e2=V[tri[:,2]]-V[tri[:,0]]
 flip=np.cross(e1,e2)[:,2]<0;tri[flip]=tri[flip][:,::-1]
 fn=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]);N=np.zeros_like(V)
 for c in range(3):np.add.at(N,tri[:,c],fn)
 N/=np.maximum(1e-12,np.linalg.norm(N,axis=1,keepdims=True))
 uv=np.c_[p[:,0]/W,p[:,1]/H];M=np.array([1,1,-1])
 v=np.vstack([V,V*M]);nn=np.vstack([N,N*M]);t=np.vstack([uv,uv]);kk=np.vstack([tri,tri[:,::-1]+len(V)])
 g=nd.gaussian_filter(im.mean(2),1)-nd.gaussian_filter(im.mean(2),6);gx,gy=nd.sobel(g,1)/40,nd.sobel(g,0)/40
 nm=np.dstack([-gx,gy,np.ones_like(gx)]);nm/=np.linalg.norm(nm,axis=2,keepdims=True)
 mat=dict(name=path.stem,colour=Image.fromarray(im.clip(0,255).astype(np.uint8)),factor=[1,1,1,1],normal=Image.fromarray(((nm*.5+.5)*255).astype(np.uint8)),
  orm=None,rough=.34,metal=.12,occluded=False,mode='OPAQUE')
 return (v,nn,t,kk),mat
def disk(r):
 y,x=np.mgrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
for name,e in FISH.items():
 p=fish/e['from']
 if not p.exists():print('missing',name);continue
 g,m=inflate(p,e['size']);add(name,[g],[m],e.get('tris',900),e.get('px',512))

(out/'props.bin').write_bytes(struct.pack('<2I',count,len(index))+bytes(blob)+np.array(index,np.uint32).tobytes())
def ktx(png,name,kind):
 raw=png.read_bytes();seen=work/(hashlib.sha1(raw+kind.encode()).hexdigest()+'.ktx2')
 if seen.exists():(out/(name+'.ktx2')).write_bytes(seen.read_bytes());return
 tri=struct.pack('<9f',0,0,0,1,0,0,0,1,0)+struct.pack('<6f',0,0,1,0,0,1)
 slot={'metallicRoughnessTexture':{'index':0}} if kind=='attrib' else {'baseColorTexture':{'index':0}}
 doc={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'TEXCOORD_0':1},'material':0}]}],
  'materials':[{'pbrMetallicRoughness':slot}],'textures':[{'source':0}],'images':[{'mimeType':'image/png','bufferView':2}],
  'accessors':[{'bufferView':0,'componentType':5126,'count':3,'type':'VEC3','min':[0,0,0],'max':[1,1,0]},{'bufferView':1,'componentType':5126,'count':3,'type':'VEC2'}],
  'bufferViews':[{'buffer':0,'byteLength':36},{'buffer':0,'byteOffset':36,'byteLength':24},{'buffer':0,'byteOffset':60,'byteLength':len(raw)}],'buffers':[{'byteLength':60+len(raw)}]}
 j=json.dumps(doc).encode();j+=b' '*(-len(j)%4);b=tri+raw;b+=b'\0'*(-len(b)%4)
 src,dst=work/'t.in.glb',work/'t.out.glb'
 src.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
 subprocess.run([packer,'-i',str(src),'-o',str(dst),'-tc','-tq','9','-tj','4','-kv','-km'],check=True,stdout=subprocess.DEVNULL)
 d=dst.read_bytes();n=struct.unpack_from('<I',d,12)[0];g=json.loads(d[20:20+n]);v=g['bufferViews'][g['images'][0]['bufferView']];at=28+n+v.get('byteOffset',0)
 seen.write_bytes(d[at:at+v['byteLength']]);(out/(name+'.ktx2')).write_bytes(seen.read_bytes())
for f in out.glob('*.ktx2'):f.unlink()
for s in sorted(colours):
 for key,sheet,kind in (('c',colours,'color'),('n',normals,'attrib')):
  Image.fromarray(sheet[s]).save(work/f'{s}.{key}.png');ktx(work/f'{s}.{key}.png',f'{s}.{key}',kind)
(root/'src/library.js').write_text('// Written by tools/props/build.py\nexport default '+json.dumps({'sheets':len(colours),'props':book},separators=(',',':'))+'\n')
print(len(book),'props',count,'vertices',len(index)//3,'triangles',len(colours),'sheets',sum(f.stat().st_size for f in out.iterdir())>>10,'KB')
