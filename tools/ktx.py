"""Encode one PNG as an ETC1S KTX2 file with mipmaps, by way of gltfpack."""
import json,struct,subprocess
def encode(png,to,kind,work,packer):
 # gltfpack only takes a scene, so give it one triangle and take the
 # encoded image back out of the binary chunk.
 blob=struct.pack('<9f',0,0,0,1,0,0,0,1,0)+struct.pack('<6f',0,0,1,0,0,1)
 raw=png.read_bytes()
 doc={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],
  'meshes':[{'primitives':[{'attributes':{'POSITION':0,'TEXCOORD_0':1},'material':0}]}],
  'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0}}}],
  'textures':[{'source':0}],'images':[{'mimeType':'image/png','bufferView':2}],
  'accessors':[{'bufferView':0,'componentType':5126,'count':3,'type':'VEC3','min':[0,0,0],'max':[1,1,0]},
   {'bufferView':1,'componentType':5126,'count':3,'type':'VEC2'}],
  'bufferViews':[{'buffer':0,'byteLength':36},{'buffer':0,'byteOffset':36,'byteLength':24},
   {'buffer':0,'byteOffset':60,'byteLength':len(raw)}],'buffers':[{'byteLength':60+len(raw)}]}
 if kind=='attrib':doc['materials'][0]={'pbrMetallicRoughness':{'metallicRoughnessTexture':{'index':0}}}
 j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
 b=blob+raw;b+=b'\0'*(-len(b)%4)
 src,dst=work/(to.stem+'.in.glb'),work/(to.stem+'.out.glb')
 src.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
 subprocess.run([packer,'-i',str(src),'-o',str(dst),'-tc','-tq','10' if kind=='attrib' else '9','-tj','4','-kv','-km'],check=True,stdout=subprocess.DEVNULL)
 d=dst.read_bytes();n=struct.unpack_from('<I',d,12)[0]
 g=json.loads(d[20:20+n]);v=g['bufferViews'][g['images'][0]['bufferView']]
 at=28+n+v.get('byteOffset',0)
 to.write_bytes(d[at:at+v['byteLength']])
 src.unlink();dst.unlink()
