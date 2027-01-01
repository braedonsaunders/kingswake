// The guns themselves. Written by tools/guns/build.py from openly licensed models,
// see public/guns/CREDITS.md. Each is in metres, points down -z, and has its
// origin where the right hand holds it. Pieces that move hang on their own pins.
import * as T from 'three/webgpu'
import {materialReference} from 'three/tsl'
import cast from './gunCast.js'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {isGun} from '../shared/arms.js'
import {enqueue,bump,PRI,isCurtain} from './streamQueue.js'

const racks=new Map(),ownedGuns=new Set(),V=a=>new T.Vector3(...a)
// Seen from further off only these still move by themselves.
const loose=new Set(['round','charge','shelll','shellr']),moving=new Set(['blade','rod','lever','barrels','cylinder',...loose])
let gpu
function blank(srgb){
 const t=new T.CompressedTexture([{data:new Uint8Array(srgb?[90,72,60,120]:[128,128,128,128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true
 return t
}
function finish(k){
 const map=blank(true),normalMap=blank(false),metalnessMap=blank(false),m=new T.MeshStandardMaterial({name:'Gun · '+k,map,normalMap,metalnessMap,metalness:1,roughness:1})
 m.normalScale.set(1,-1);m.defines={...m.defines,KW_PACKED:1}
 const gun=materialReference('metalnessMap','texture')
 m.kw={key:'gun',metal:()=>materialReference('metalness','float').mul(gun.r),
  // Corners do not mirror the open sky.
  finish({reflectedLight}){
   reflectedLight.indirectSpecular.mulAssign(gun.a.mul(gun.a))
   reflectedLight.indirectDiffuse.mulAssign(gun.a.mul(.45).add(.55))
  }}
 return m
}
function rack(k,eager=true,priority=PRI.URGENT,afterCurtain=false){
 let r=racks.get(k)
 if(!r){
  const {parts,box,low,high}=cast[k],ball=new T.Sphere(V(low).add(V(high)).multiplyScalar(.5),V(high).distanceTo(V(low))/2),bounds=new T.Box3(V(box[0]),V(box[1])),nothing=new T.Box3(new T.Vector3(),new T.Vector3())
  const empty=firm=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.boundingSphere=ball;g.boundingBox=firm?bounds:nothing;g.userData.shared=true;return g}
  r={material:finish(k),near:{},far:{},ready:false,waiting:[]}
  for(const name in parts){r.near[name]=empty(name==='body');if(name==='body'||moving.has(name))r.far[name]=empty(name==='body')}
  racks.set(k,r)
 }
 if(gpu&&eager){
  if(r.coming)bump('gun:'+k,priority,!afterCurtain)
  else bring(k,{priority,afterCurtain})
 }
 return r
}
function bring(k,{priority=PRI.URGENT,afterCurtain=false}={}){
 const r=rack(k,false),{count,low,high,parts}=cast[k]
 if(r.coming){
  bump('gun:'+k,priority,!afterCurtain)
  return r.coming
 }
 return r.coming=enqueue({
  key:'gun:'+k,priority,afterCurtain,track:false,
  run:async()=>{
   const ktx=transcoder(gpu),[raw,...sheets]=await Promise.all([
    fetch(asset('/guns/'+k+'.bin')).then(q=>{checkStale(q);if(!q.ok)throw Error(q.status);return q.arrayBuffer()}),
    ...['c','n','m'].map(s=>ktx.loadAsync('/guns/'+k+'.'+s+'.ktx2'))])
   // Keep the rack ready without reserving GPU space for every gun
   // in it. Upload owned pieces now and let Three upload the rest on
   // their first draw. Both paths drop the decoded blocks afterwards.
   for(const [i,name] of ['map','normalMap','metalnessMap'].entries()){
    const t=r.material[name]
    queueUpload(()=>{adopt(t,sheets[i]);if(ownedGuns.has(k))gpu.initTexture(t)},'gun:'+k+':'+name,{heavy:true})
   }
   const total=new Uint32Array(raw,4,1)[0],whole=new Uint16Array(raw,8,count*8),signed=new Int16Array(raw,8,count*8),index=new Uint16Array(raw,8+count*16,total)
   const position=new Float32Array(count*3),normal=new Int16Array(count*3),uv=new Uint16Array(count*2)
   for(let i=0;i<count;i++){
    for(let c=0;c<3;c++){position[i*3+c]=low[c]+(high[c]-low[c])*whole[i*8+c]/65535;normal[i*3+c]=signed[i*8+3+c]}
    uv[i*2]=whole[i*8+6];uv[i*2+1]=whole[i*8+7]
   }
   const shared={position:new T.BufferAttribute(position,3),normal:new T.BufferAttribute(normal,3,true),uv:new T.BufferAttribute(uv,2,true)}
   const fill=(g,cuts)=>{
    for(const a in shared)g.setAttribute(a,shared[a])
    const list=new Uint16Array(cuts.reduce((n,c)=>n+c[1],0));let at=0
    for(const [from,n] of cuts){list.set(index.subarray(from,from+n),at);at+=n}
    g.setIndex(new T.BufferAttribute(list,1))
   }
   for(const name in parts)fill(r.near[name],[parts[name].near])
   for(const name in r.far)fill(r.far[name],name==='body'?Object.keys(parts).filter(q=>!r.far[q]||q==='body').map(q=>parts[q].far):[parts[name].far])
   r.ready=true
   for(const f of r.waiting.splice(0))f()
  }
 }).catch(e=>{r.coming=null;console.warn('No '+k,e.message)})
}
// Whatever is carried comes at once, the rest behind the curtain in quiet background slots.
export function dressGuns(renderer,own=[]){
 gpu=renderer
 const first=own.filter(isGun),rest=Object.keys(cast).filter(k=>!first.includes(k))
 for(const k of first)ownedGuns.add(k)
 for(const k of rest)bring(k,{priority:PRI.BG,afterCurtain:true})
 return Promise.all(first.map(k=>bring(k,{priority:PRI.NEAR,afterCurtain:false})))
}
export const whenGun=(k,f)=>{const r=rack(k,true,PRI.URGENT,false);if(r.ready)f();else r.waiting.push(f)}
export const gunReady=k=>rack(k,false).ready
export const gunMaterial=k=>rack(k,false).material
export const gunPiece=(k,name)=>rack(k,true,PRI.URGENT,false).near[name]
// Fit a turned lip to the muzzle. The bell follows the hinge as the
// blunderbuss opens. Keep its top below the bead on both barrels.
const ferrules=new Map()
function ferrule(k,[x,y,z]){
 const flare=k==='scatter',small=k==='pistol'
 if(!ferrules.has(k)){
  const r=small?.0095:k==='musket'?.017:.015
  const rings=flare?[[.041,0],[.046,0],[.046,.009],[.043,.012],[.039,.012],[.027,.055],[.021,.118],[.023,.122],[.023,.131],[.019,.134],[.017,.134],[.016,.065],[.041,0]]:
    [[r*.83,0],[r*1.15,0],[r*1.15,.006],[r,.009],[r,.018],[r*1.12,.019],[r*1.12,.023],[r*.83,.023],[r*.83,0]]
  const g=new T.LatheGeometry(rings.map(([a,b])=>new T.Vector2(a,b)),24).rotateX(Math.PI/2)
  if(flare){
   const a=g.attributes.position
   for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)-.031*Math.max(0,1-a.getZ(i)/.10))
   g.computeVertexNormals()
  }
  const m=new T.MeshStandardMaterial({color:0xffd080,roughness:.32,metalness:.7})
  ferrules.set(k,new T.Mesh(g,m))
 }
 const ring=ferrules.get(k).clone()
 ring.position.set(x,y,z)
 return ring
}
// far: what somebody else carries, a fifth of the triangles and few draws.
export function firearm(k,{far=false}={}){
 const defer=far||(isCurtain()&&!ownedGuns.has(k))
 const r=rack(k,true,defer?PRI.TOWN:PRI.URGENT,defer),{parts,points,box}=cast[k],group=new T.Group(),pieces={},meshes=[]
 group.name=k
 for(const name in far?r.far:r.near){
  const pin=new T.Group(),mesh=new T.Mesh((far?r.far:r.near)[name],r.material),at=parts[name].at
  pin.name=name;pin.position.set(...at);mesh.position.set(-at[0],-at[1],-at[2]);mesh.castShadow=mesh.receiveShadow=far;mesh.frustumCulled=far
  pin.userData.home=pin.position.clone();pin.add(mesh);group.add(pin);pieces[name]=pin;meshes.push(mesh)
  if(loose.has(name)||name==='blade')pin.visible=false
  // The jaws of the flintlock were modelled for thicker fingers than ours.
  if(name==='cock'||name==='frizzen')pin.scale.set(.74,.9,.9)
 }
 const barrel=pieces.barrels||pieces.body,ring=ferrule(k,points.muzzle)
 ring.position.sub(barrel.position);barrel.add(ring)
 return {k,group,parts:pieces,meshes,points:Object.fromEntries(Object.entries(points).map(([q,p])=>[q,V(p)])),length:box[1][2]-box[0][2],blade:pieces.blade||new T.Group()}
}
