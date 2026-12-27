"""Read any glTF scene, write a plain one, and let gltfpack thin it out."""
import io,json,struct,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
work=packer=scans=None
def setup(w,p,s=None):
 global work,packer,scans
 work,packer,scans=Path(w),p,s and Path(s)
KIND={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
WIDE={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}

class Scene:
 def __init__(self,path):
  self.dir=path.parent;raw=path.read_bytes();self.bin=None
  if raw[:4]==b'glTF':
   n=struct.unpack_from('<I',raw,12)[0];self.doc=json.loads(raw[20:20+n]);self.bin=raw[28+n:]
  else:self.doc=json.loads(raw)
  self.buffers=[self.bin if 'uri' not in b else (self.dir/b['uri']).read_bytes() for b in self.doc['buffers']]
 def view(self,i):
  v=self.doc['bufferViews'][i];o=v.get('byteOffset',0)
  return self.buffers[v['buffer']][o:o+v['byteLength']],v.get('byteStride')
 def read(self,i):
  a=self.doc['accessors'][i];raw,stride=self.view(a['bufferView']);t=np.dtype(KIND[a['componentType']]);w=WIDE[a['type']]
  o=a.get('byteOffset',0);n=a['count']
  if stride and stride!=t.itemsize*w:
   m=np.lib.stride_tricks.as_strided(np.frombuffer(raw,np.uint8,offset=o),(n,t.itemsize*w),(stride,1)).copy()
   d=m.view(t).reshape(n,w)
  else:d=np.frombuffer(raw,t,n*w,o).reshape(n,w)
  if a.get('normalized'):d=np.maximum(d/np.iinfo(t).max,-1)
  return d
 def image(self,i):
  m=self.doc['images'][i]
  return Image.open(self.dir/m['uri'] if 'uri' in m else io.BytesIO(self.view(m['bufferView'])[0])).convert('RGB')
 def texture(self,ref):
  if ref is None:return None
  t=self.doc['textures'][ref['index']]
  return self.image(t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source')))
 def parts(self,want=None):
  """[(node name, material, positions, normals, uvs, indices)] in world space"""
  d=self.doc;res=[]
  def matrix(n):
   if 'matrix' in n:return np.array(n['matrix'],float).reshape(4,4).T
   m=np.eye(4);x,y,z,w=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1])
   m[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(s)
   m[:3,3]=n.get('translation',[0,0,0]);return m
  def walk(i,up,inside):
   n=d['nodes'][i];m=up@matrix(n);name=n.get('name','');hit=inside or want is None or any(name==w or (w.endswith('*') and name.startswith(w[:-1])) for w in want)
   if hit and 'mesh' in n:
    for p in d['meshes'][n['mesh']]['primitives']:
     a=p['attributes'];v=self.read(a['POSITION']).astype(float);k=self.read(p['indices']).reshape(-1,3).astype(np.int64)
     q=np.linalg.inv(m[:3,:3]).T
     nn=self.read(a['NORMAL']).astype(float)@q.T;nn/=np.maximum(1e-9,np.linalg.norm(nn,axis=1,keepdims=True))
     if np.linalg.det(m[:3,:3])<0:k=k[:,::-1]
     res.append((name,p.get('material',0),v@m[:3,:3].T+m[:3,3],nn,self.read(a['TEXCOORD_0']).astype(float),k))
   for c in n.get('children',[]):walk(c,m,hit)
  for i in d['scenes'][d.get('scene',0)]['nodes']:walk(i,np.eye(4),False)
  return res
 def maps(self,i):
  m=self.doc['materials'][i];p=m.get('pbrMetallicRoughness',{})
  c=self.texture(p.get('baseColorTexture'));n=self.texture(m.get('normalTexture'));r=self.texture(p.get('metallicRoughnessTexture'))
  f=p.get('baseColorFactor',[1,1,1,1]);mode=m.get('alphaMode','OPAQUE')
  return dict(name=m.get('name',''),colour=c,factor=f,normal=n,orm=r,rough=p.get('roughnessFactor',1.),metal=p.get('metallicFactor',1.),
   occluded='occlusionTexture' in m or self.dir.parent==scans,mode=mode)

def glb(path,groups):
 """Plain float scene, one primitive per material, for gltfpack to simplify."""
 blob=b'';views=[];acc=[];prims=[]
 def put(a,t,kind,box=False):
  nonlocal blob
  b=a.tobytes();views.append({'buffer':0,'byteOffset':len(blob),'byteLength':len(b)});blob+=b+b'\0'*(-len(b)%4)
  e={'bufferView':len(views)-1,'componentType':t,'count':len(a) if kind!='SCALAR' else a.size,'type':kind}
  if box:e['min']=a.min(0).tolist();e['max']=a.max(0).tolist()
  acc.append(e);return len(acc)-1
 for i,(v,n,uv,k) in enumerate(groups):
  prims.append({'material':i,'indices':put(k.astype(np.uint32).ravel(),5125,'SCALAR'),'attributes':{
   'POSITION':put(v.astype(np.float32),5126,'VEC3',True),'NORMAL':put(n.astype(np.float32),5126,'VEC3'),'TEXCOORD_0':put(uv.astype(np.float32),5126,'VEC2')}})
 doc={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'prop'}],'meshes':[{'primitives':prims}],
  'materials':[{'name':'m%d'%i,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1]}} for i in range(len(groups))],
  'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(blob)}]}
 j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
 path.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob)

def simplify(groups,target,error=.02):
 total=sum(len(g[3]) for g in groups)
 if total<=target:return groups
 a,b=work/'in.glb',work/'out.glb';glb(a,groups)
 cmd=[packer,'-i',str(a),'-o',str(b),'-noq','-kn','-km','-kv','-si',str(max(.0005,target/total)),'-se','%.4f'%error]
 subprocess.run(cmd,check=True,stdout=subprocess.DEVNULL)
 s=Scene(b);res=[None]*len(groups)
 for _,mat,v,n,uv,k in s.parts():
  i=int(s.doc['materials'][mat]['name'][1:])
  if res[i] is None:res[i]=(v,n,uv,k)
  else:
   o=res[i];res[i]=(np.vstack([o[0],v]),np.vstack([o[1],n]),np.vstack([o[2],uv]),np.vstack([o[3],k+len(o[0])]))
 return [r or (np.zeros((0,3)),np.zeros((0,3)),np.zeros((0,2)),np.zeros((0,3),np.int64)) for r in res]
