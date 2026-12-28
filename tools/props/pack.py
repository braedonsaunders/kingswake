"""The shelves of the prop library: tiles in shared sheets, vertices in one
buffer, and a book that says where everything is. build.py fills them from
nothing; append.py puts a few more things on the end."""
import hashlib,json,math,struct,subprocess
import numpy as np
from PIL import Image
from remake import coarser
from scene import simplify
SHEET=2048
work=packer=out=None
def start(work_,packer_,out_):
 global work,packer,out
 work,packer,out=work_,packer_,out_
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
def sheets():
 """Compress and write out every sheet that was painted on."""
 for s in sorted(colours):
  for key,sheet,kind in (('c',colours,'color'),('n',normals,'attrib')):
   Image.fromarray(sheet[s]).save(work/f'{s}.{key}.png');ktx(work/f'{s}.{key}.png',f'{s}.{key}',kind)
