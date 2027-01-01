// Bake both lengths of wain and the high riding saddle. Run with node and gltfpack from the root.
// The centres of the wheels, the traces and seats also drive the ride animation.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {fits} from '../../src/rides.js'

globalThis.self=globalThis
globalThis.FileReader=class{
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const {sin,cos,PI}=Math,tau=2*PI
const dark=0x492818,oak=0x895333,end=0xad7547,iron=0x42434a,rim=0x646065,gold=0xc8984d,ox=0x762d22
const v=a=>new T.Vector3(...a)
function bench(parent,lod){
 const parts=[]
 function add(g,c){
  const {position:p,normal:n}=g.attributes,a=[],uv=[]
  const base=new T.Color(c)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),top=Math.abs(n.getY(i))>.65
   uv.push((top||Math.abs(n.getX(i))>.6?z:x)+c%19*.17,top?x:y)
   const grain=.81+.19*sin(p.getX(i)*171+p.getY(i)*326+sin(5*p.getZ(i)))
   a.push(...base.clone().multiplyScalar(grain).toArray())
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  parts.push(g.index?g.toNonIndexed():g)
 }
 function block(c,x,y,z,w,h,d,angle=0){
  const g=!lod?new RoundedBoxGeometry(w,h,d,1,Math.min(.012,w*.24,h*.24,d*.24)):new T.BoxGeometry(w,h,d)
  add(g.rotateX(angle).translate(x,y,z),c)
 }
 function rod(c,a,b,r,s=r,n=lod?6:9){
  const axis=v(b).sub(v(a)),mid=v(a).lerp(v(b),.5)
  const g=new T.CylinderGeometry(s,r,axis.length(),n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v([0,1,0]),axis.normalize()))
  add(g.translate(...mid.toArray()),c)
 }
 function panel(c,n,m,f){
  const pos=[],idx=[]
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const k=pos.length/3
   pos.push(...f(i/n,j/m))
   if(i&&j)idx.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx)
  g.computeVertexNormals();add(g,c)
 }
 function finish(){
  if(parts.length){
   const geometry=mergeVertices(mergeGeometries(parts),.00001)
   const material=new T.MeshStandardMaterial({name:'carved',vertexColors:true,metalness:.08,roughness:.76,side:T.DoubleSide})
   parent.add(new T.Mesh(geometry,material))
  }
 }
 return {block,rod,panel,finish}
}
function wain(kind,lod){
 const long=kind==='carriage',spec=fits[kind],root=new T.Group()
 const {block,rod,finish}=bench(root,lod)
 const node=(name,x,y,z)=>{
  const part=new T.Group()
  part.name=name;part.position.set(x,y,z);root.add(part)
  return bench(part,lod)
 }
 if(long){
  // The post rides in the old enclosed saloon. Protect the two big
  // side lights with a forged lattice and a gilt rosette on each door.
  for(const s of [-1,1]){
   const x=s*.667
   for(const j of [-1,1]){
    rod(iron,[x,1.66,.14],[x,2.10,.14+j*.246],.014)
    rod(iron,[x,2.10,.14+j*.246],[x,2.53,.14],.014)
   }
   for(let i=0;i<8;i++){
    const a=i*PI/4
    rod(gold,[x,1.36,.14],[x,1.36+.154*cos(a),.14+.154*sin(a)],.035,.007)
   }
   rod(ox,[s*.62,1.36,.14],[x,1.36,.14],.092)
   rod(gold,[x,1.36,.14],[s*.69,1.36,.14],.057,.023)
  }
 }else{
  const w=.54,front=-1.04,back=1.31,mid=(front+back)/2,len=back-front
  const floor=.955
  for(let i=-3;i<=3;i++)block(i%2?oak:end,i*.16,floor-.052,mid,.156,.1,len)
  for(const s of [-1,1]){
   block(dark,.37*s,floor-.17,mid,.134,.153,len)
   for(let i=0;i<3;i++)block([oak,0x72402a,0x975834,oak][i],s*(w+.013*i),floor+.082+.16*i,mid,.068,.151,len)
   const cap=floor+.48
   block(dark,s*(w+.035),cap,mid,.099,.051,len)
   for(const z of [front+.09,mid-.16,back-.09]){
    block(iron,s*(w+.083),cap-.28,z,.042,.66,.09)
    block(rim,s*(w+.045),cap+.03,z,.13,.031,.096)
    if(!lod)for(let i=0;i<3;i++)rod(gold,[s*.64,cap-.07-.163*i,z],[s*.66,cap-.07-.163*i,z],.023,.016,6)
   }
   if(lod<2){
    for(const [a,b] of [[front+.14,mid-.21],[mid-.11,back-.14]])rod(dark,[s*.602,cap-.42,a],[s*.609,cap-.05,b],.037,.037,5)
    const z=back-.09
    block(iron,s*.37,floor+.21,z+.119,.075,.53,.04)
    rod(rim,[s*.29,floor,z+.13],[s*.45,floor,z+.13],.037)
   }
  }
  for(const z of [back,front])for(let j=0;j<(z===front?1:3);j++)block(j===1?oak:0x79462a,0,floor+.08+.16*j,z,1.08,.148,.065)
  {
   const [,y,z]=spec.hip
   for(const s of [-1,1])block(dark,.395*s,(floor+y-.15)/2,z,.092,y-floor-.15,.33)
   block(end,0,y-.184,z-.025,1.07,.089,.49)
   block(oak,0,y+.04,z+.31,1.04,.29,.069,-.12)
   for(const s of [-1,1])block(iron,.411*s,y-.042,z+.344,.06,.44,.051,-.12)
   for(const s of [-1,1]){
    block(iron,s*.53,1.39,-.92,.12,.058,.129)
    block(oak,s*.495,1.13,-.46,.057,.34,.12)
    rod(end,[s*.495,1.26,-.46],[s*.495,1.33,-.46],.05,.035)
    if(!lod)for(let j=0;j<10;j++){
     rod(gold,[s*(.034+j*.049),y-.185,z-.277],[s*(.034+j*.049),y-.185,z-.25],.009)
    }
   }
   block(end,0,floor+.056,-.34,.953,.08,.11,-.28)
   for(const s of [-1,1]){
    rod(iron,[s*.374,1.08,-1.04],[s*.374,1.205,-1.04],.021)
    rod(gold,[s*.374,1.205,-1.04],[s*.328,1.25,-1.04],.022)
   }
   rod(gold,[-.328,1.25,-1.04],[.328,1.25,-1.04],.022)
  }
 }
 for(const [i,[x,r,z,s]] of spec.wheels.entries()){
  const wheel=node(['wheel_fl','wheel_fr','wheel_rl','wheel_rr'][i],x,r,z)
  const spokes=long?10:8
  for(let j=0;j<spokes;j++){
   const a=j*tau/spokes
   wheel.rod(j%2?oak:end,[0,.07*cos(a),.07*sin(a)],[0,(r-.061)*cos(a),(r-.061)*sin(a)],.059,.044,lod?5:10)
   if(!lod)wheel.rod(iron,[s*.047,(r-.07)*cos(a),(r-.07)*sin(a)],[s*.068,(r-.07)*cos(a),(r-.07)*sin(a)],.026,.016,6)
  }
  for(const [radius,thick,c] of [[r-.063,.052,oak],[r-.014,.016,iron]]){
   const h=c===iron?.068:.054
   const ring=[[-h,-thick],[h,-thick],[h,thick],[-h,thick],[-h,-thick]]
   for(let j=0;j<4;j++)wheel.panel(c,lod?20:36,1,(u,t)=>{
    const [ax,dy]=ring[j+t]
    return [ax,(radius+dy)*cos(tau*u),(radius+dy)*sin(tau*u)]
   })
  }
  wheel.rod(dark,[-.127,0,0],[.127,0,0],.138)
  wheel.rod(rim,[s*.095,0,0],[s*.155,0,0],.147,.124)
  wheel.rod(gold,[s*.155,0,0],[s*.178,0,0],.065,.054,8)
  if(!lod)for(let i=0;i<spokes;i++){
   const a=i*tau/spokes
   wheel.rod(gold,[s*.148,.097*cos(a),.097*sin(a)],[s*.163,.097*cos(a),.097*sin(a)],.018,.011,7)
   const t=a+.5*tau/spokes
   wheel.rod(rim,[s*.05,(r-.06)*cos(t), (r-.06)*sin(t)],[s*.067,(r-.06)*cos(t),(r-.06)*sin(t)],.014)
  }
  wheel.finish()
 }
 finish()
 return root
}
function saddle(lod){
 const root=new T.Group(),{panel,rod,finish}=bench(root,lod),n=[22,12,7][lod]
 for(const s of [-1,1]){
  const bow=(a,t)=>{
   const x=2*a-1
   const run=s>0?.324+.114*t-.073*x*x:-.024-.089*t+.079*x*x
   return [x*.228*(1-.1*t),1.603-.108*x*x+t*(s>0?.318:.244),run]
  }
  // Bend both faces over the seat and close the edges of the tree.
  panel(oak,n,5,bow)
  panel(ox,n,5,(a,t)=>{
   const [x,y,z]=bow(a,t)
   return [x,y,z-.039*s]
  })
  for(const edge of [0,1])panel(dark,5,1,(a,t)=>{
   const [x,y,z]=bow(edge,a)
   return [x,y,z-.039*s*t]
  })
  panel(iron,n,1,(u,t)=>{
   const [x,y,z]=bow(u,1-.166*t)
   return [x,y,z+s*.003]
  })
  const rim=a=>{const [x,y,z]=bow(a,1);return [x,y,z-s*.019]}
  for(let j=0;j<n;j++)rod(end,rim(j/n),rim((j+1)/n),.024)
  if(!lod)for(let j=0;j<7;j++){
   const [x,y,z]=bow((j+1)/8,.924)
   rod(gold,[x,y,z-.017],[x,y,z+.017],.012)
  }
  for(const z of [.034,.075]){
   rod(dark,[s*.21,1.643,z+.12],[s*.377,1.436,z+.08],.015)
   rod(dark,[s*.377,1.436,z+.08],[s*.416,.963,z],.015)
  }
  const loop=t=>[s*.415,.865+.102*cos(t),.055+.09*sin(t)]
  const steps=[14,9,6][lod]
  for(let j=0;j<steps;j++)rod(iron,loop(j*tau/steps),loop((j+1)*tau/steps),.014)
 }

 finish()
 return root
}
// The detailed coach, axles and leatherwork are in the last lake before
// the change of age. Cut the old work at its seams, once at bake time.
// Never load a second set of wheels or an invisible hood at run time.
function unpack(b){
 const n=b.readUInt32LE(12)
 return {doc:JSON.parse(b.subarray(20,20+n)),bin:b.subarray(28+n)}
}
function textured(bytes,source){
 const {doc,bin}=unpack(bytes)
 const chunks=[bin]
 // Keep the original KTX2 mip chains and transforms without transcoding.
 doc.samplers=source.doc.samplers
 doc.textures=source.doc.textures
 doc.images=source.doc.images.map(image=>{
  const {byteOffset=0,byteLength}=source.doc.bufferViews[image.bufferView]
  const at=doc.buffers[0].byteLength
  chunks.push(source.bin.subarray(byteOffset,byteOffset+byteLength),Buffer.alloc((-byteLength)&3))
  doc.buffers[0].byteLength+=byteLength+((-byteLength)&3)
  return {...image,bufferView:doc.bufferViews.push({buffer:0,byteOffset:at,byteLength})-1}
 })
 doc.materials=doc.materials.map(m=>source.doc.materials.find(o=>o.name===m.name)||m)
 doc.extensionsRequired=doc.extensionsUsed=['KHR_texture_basisu','KHR_texture_transform']
 const json=Buffer.from(JSON.stringify(doc)),padding=Buffer.alloc((-json.length)&3,32)
 const header=Buffer.alloc(20),block=Buffer.alloc(8)
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(json.length+padding.length,12);header.write('JSON',16)
 block.writeUInt32LE(doc.buffers[0].byteLength);block.write('BIN',4)
 const out=Buffer.concat([header,json,padding,block,...chunks])
 out.writeUInt32LE(out.length,8)
 return out
}

function islands(g){
 // Weld coincident positions only for finding connected parts. Keep the
 // UV seams and hard normals on the exported surfaces.
 const up=[],seen=new Map(),p=g.attributes.position,idx=g.index.array
 const find=i=>up[i]===i?i:up[i]=find(up[i])
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join()
  up[i]=seen.get(key)??i;seen.set(key,up[i])
 }
 for(let j=0;j<idx.length;j+=3){
  const a=find(idx[j]);up[find(idx[j+1])]=a;up[find(idx[j+2])]=a
 }
 const parts=new Map(),point=new T.Vector3()
 for(const i of idx){
  const id=find(i)
  if(!parts.has(id))parts.set(id,{box:new T.Box3(),indices:[]})
  const {box,indices}=parts.get(id)
  box.expandByPoint(point.fromBufferAttribute(p,i));indices.push(i)
 }
 return parts.values()
}

async function reclaim(root,kind,lod,file){
 const bytes=execFileSync('git',['show','3defa22c:public/rides/'+(file==='saddle.2.glb'?'saddle.1.glb':file)],{maxBuffer:4<<20})
 const source=unpack(bytes)
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(parser=>({
  name:'geometry',beforeRoot(){parser.json.materials=parser.json.materials.map(({name})=>({name}))}
 }))
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 scene.updateMatrixWorld()
 const gear=kind==='saddle',mail=kind==='carriage',spec=fits[kind]?.shafts
 const body=[],poles=[]
 scene.traverse(o=>{
  if(!o.isMesh||o.parent.name.startsWith('wheel'))return
  const g=new T.BufferGeometry(),original=o.geometry
  for(const [name,a] of Object.entries(original.attributes)){
   const data=new T.Float32BufferAttribute(new Float32Array(a.count*a.itemSize),a.itemSize)
   for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)data.setComponent(i,j,a.getComponent(i,j))
   g.setAttribute(name,data)
  }
  g.setIndex(original.index);g.applyMatrix4(o.matrixWorld)
  if(o.material.name==='glass'){root.add(new T.Mesh(g,o.material));return}
  const p=g.attributes.position,keep=[],turn=[]
  for(const {box:{min:a,max:b},indices} of islands(g)){
   if(gear){
    // Keep the shaped skirts, seat, saddlebags, girth and breast band.
    // Remove the horn and the broad leather fenders with their irons.
    if(o.parent.name!=='breast'){
     if(a.z<.12&&b.z<.24&&(a.x>.18||b.x<-.18)&&a.y<1.11&&Math.max(b.x,-a.x)>.4)continue
     if(b.y>1.8)for(const i of new Set(indices)){
      p.setY(i,Math.min(p.getY(i),1.751))
     }
    }
   }else if(b.z<(mail?-1.78:-.805)&&b.y<(mail?1.1:9)){
    // Spread the old tugs to match the moving harness on both teams.
    for(const i of new Set(indices)){
     const x=p.getX(i),z=p.getZ(i),w=T.MathUtils.smoothstep(spec.hook[2]-.05-z,0,spec.hook[2]-spec.horse-.25)
     p.setXYZ(i,x+Math.sign(x)*w*(mail?.0205:.0655),p.getY(i)+w*(mail?-.02:[.012,.013,0][lod]),z-spec.pivot)
    }
    turn.push(...indices)
    continue
   }else if(!mail&&b.y>.90){
    // The old quilted seat and back share a shell with the floor.
    // Trim the skirt below the bench and let it into the trestles.
    if(b.y>1.59&&b.y<1.63&&a.y<.91){
     for(let j=0;j<indices.length;j+=3){
      const triangle=indices.slice(j,j+3)
      if(triangle.every(i=>p.getY(i)>1.22&&p.getZ(i)>-.04))keep.push(...triangle)
     }
     continue
    }
    // Salvage the lamps for the front corners of the ore bed.
    if(a.z<-.74||b.z>-.60||a.y<.95||Math.max(a.x,-b.x)<.34)continue
    for(const i of new Set(indices))p.setXYZ(i,p.getX(i)+Math.sign(p.getX(i))*.122,p.getY(i)+.41,p.getZ(i)-.23)
   }
   keep.push(...indices)
  }
  if(keep.length)body.push(g.clone().setIndex(keep))
  if(turn.length)poles.push(g.clone().setIndex(turn))
 })
 const stock=new T.MeshStandardMaterial({name:'body'})
 root.add(new T.Mesh(mergeGeometries(body),stock))
 if(spec){
  const node=new T.Group()
  node.name='shafts';node.position.z=spec.pivot;root.add(node)
  node.add(new T.Mesh(mergeGeometries(poles),stock))
 }
 return source
}

const work=mkdtempSync(tmpdir()+'/wain-')
try{
 for(const kind of ['buggy','carriage','saddle'])for(let lod=0;lod<3;lod++){
  const file=kind+(lod?'.'+lod:'')+'.glb'
  const root=kind==='saddle'?saddle(lod):wain(kind,lod)
  const source=await reclaim(root,kind,lod,file)
  const bytes=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:false})
  writeFileSync(work+'/'+file,textured(Buffer.from(bytes),source))
  execFileSync(process.env.GLTFPACK||'gltfpack',['-i',work+'/'+file,'-o',(process.argv[2]||'public/rides')+'/'+file,'-cc','-kn','-km','-kv','-vp','16','-vn','12','-vt','16',...kind==='saddle'&&lod===2?['-si','0.26']:[]])
 }
}finally{rmSync(work,{recursive:true,force:true})}
