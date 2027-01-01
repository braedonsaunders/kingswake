// The guns themselves. Written by tools/guns/build.py from openly licensed models,
// see public/guns/CREDITS.md. Each is in metres, points down -z, and has its
// origin where the right hand holds it. Pieces that move hang on their own pins.
import * as T from 'three/webgpu'
import {materialReference,mix,vec3} from 'three/tsl'
import {flintlock,furniture,foreEnd} from './webgpu/flintlock.js'
import {tiers} from '../shared/ladder.js'
import cast from './gunCast.js'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {isGun} from '../shared/arms.js'
import {enqueue,bump,PRI,isCurtain} from './streamQueue.js'

const racks=new Map(),ownedGuns=new Set(),V=a=>new T.Vector3(...a)
// Seen from further off only these still move by themselves.
const loose=new Set(['round','charge']),moving=new Set(['blade','rod','lever','cock','frizzen',...loose])
const converted=k=>k==='pistol'||k==='scatter'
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
 // The metal mask leaves the engraved lock, sights and steel untouched.
 m.userData.timber=new T.Color(0xffffff)
 m.kw={key:'gun',shared:true,
  tint:({colour})=>colour.mul(mix(materialReference('userData.timber','color'),vec3(1),gun.r)),
  metal:()=>materialReference('metalness','float').mul(gun.r),
  // Corners do not mirror the open sky.
  finish({reflectedLight}){
   reflectedLight.indirectSpecular.mulAssign(gun.a.mul(gun.a))
   reflectedLight.indirectDiffuse.mulAssign(gun.a.mul(.45).add(.55))
  }}
 return m
}
// Keep the baked grain, scratches and shadows of the red maple stock.
function stock(r,tier){
 if(tier===8)return r.material
 const stains=r.stains??=new Map()
 if(!stains.has(tier)){
  const m=r.material.clone(),base=new T.Color(tiers[8].wood.colour)
  const dye=new T.Color(tiers[tier].wood.colour)
  for(const c of ['r','g','b'])dye[c]=(dye[c]/base[c])**.72
  // MeshStandardMaterial.copy resets custom texture packing flags.
  m.defines={...r.material.defines}
  m.kw=r.material.kw
  m.userData.timber=dye
  stains.set(tier,m)
 }
 return stains.get(tier)
}
function rack(k,eager=true,priority=PRI.URGENT,afterCurtain=false){
 let r=racks.get(k)
 if(!r){
  const {parts,box,low,high}=cast[k],ball=new T.Sphere(V(low).add(V(high)).multiplyScalar(.5),V(high).distanceTo(V(low))/2),bounds=new T.Box3(V(box[0]),V(box[1])),nothing=new T.Box3(new T.Vector3(),new T.Vector3())
  const empty=firm=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.boundingSphere=ball;g.boundingBox=firm?bounds:nothing;g.userData.shared=true;return g}
  r={material:finish(k),near:{},far:{},ready:false,waiting:[]}
  for(const name in parts){
   // On converted stocks keep only the original grip, plate, trigger
   // guard and screws. Leave the entire old action off both LODs.
   if(converted(k)&&name!=='body'&&name!=='trigger')continue
   r.near[name]=empty(name==='body');if(name==='body'||moving.has(name))r.far[name]=empty(name==='body')}
  if(converted(k))r.octagonal={near:empty(true),far:empty(true)}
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
   // Append both cuts to the stock buffer once. Their indices go in
   // the body draw, so even the faceted version uses the butt's finish.
   const ends=new Map()
   let size=count
   if(converted(k))for(const n of [20,10,8]){
    const g=foreEnd(k,n)
    ends.set(n,{g,start:size})
    size+=g.attributes.position.count
   }
   const position=new Float32Array(size*3),normal=new Int16Array(size*3),uv=new Uint16Array(size*2)
   for(let i=0;i<count;i++){
    for(let c=0;c<3;c++){position[i*3+c]=low[c]+(high[c]-low[c])*whole[i*8+c]/65535;normal[i*3+c]=signed[i*8+3+c]}
    uv[i*2]=whole[i*8+6];uv[i*2+1]=whole[i*8+7]
   }
   const shared={position:new T.BufferAttribute(position,3),normal:new T.BufferAttribute(normal,3,true),uv:new T.BufferAttribute(uv,2,true)}
   for(const {g,start} of ends.values()){
    const a=g.attributes
    position.set(a.position.array,start*3)
    for(let i=0;i<a.normal.array.length;i++)normal[start*3+i]=Math.round(32767*a.normal.array[i])
    for(let i=0;i<a.uv.array.length;i++)uv[start*2+i]=Math.round(65535*a.uv.array[i])
   }
   const fill=(g,cuts,end)=>{
    for(const a in shared)g.setAttribute(a,shared[a])
    const list=new Uint16Array(cuts.reduce((n,c)=>n+c[1],end?.g.index.count||0));let at=0
    for(const [from,n] of cuts){list.set(index.subarray(from,from+n),at);at+=n}
    if(end)for(const i of end.g.index.array)list[at++]=end.start+i
    g.setIndex(new T.BufferAttribute(list,1))
   }
   for(const lod of ['near','far'])for(const name in r[lod]){
    const body=name==='body'
    const cuts=body&&lod==='far'?Object.keys(r.near).filter(q=>!r.far[q]||q==='body').map(q=>parts[q].far):[parts[name][lod]]
    fill(r[lod][name],cuts,body?ends.get(lod==='near'?20:10):undefined)
    if(body&&r.octagonal)fill(r.octagonal[lod],cuts,ends.get(8))
   }
   r.ready=true
   for(const f of r.waiting.splice(0))f()
  }
 }).catch(e=>{r.coming=null;console.warn('No '+k,e.message)})
}
// Whatever is carried comes at once, the rest behind the curtain in quiet background slots.
export function dressGuns(renderer,own=[]){
 gpu=renderer
 const first=own.filter(isGun)
 if(first.some(converted)&&!first.includes('musket'))first.push('musket')
 const rest=Object.keys(cast).filter(k=>!first.includes(k))
 for(const k of first)ownedGuns.add(k)
 for(const k of rest)bring(k,{priority:PRI.BG,afterCurtain:true})
 return Promise.all(first.map(k=>bring(k,{priority:PRI.NEAR,afterCurtain:false})))
}
export function whenGun(k,f){
 const r=rack(k,true,PRI.URGENT,false)
 const done=converted(k)?()=>whenGun('musket',f):f
 if(r.ready)done();else r.waiting.push(done)
}
export const gunReady=k=>rack(k,false).ready&&(!converted(k)||rack('musket',false).ready)
export const gunMaterial=k=>rack(k,false).material
export const gunPiece=(k,name)=>rack(k,true,PRI.URGENT,false).near[name]
// far: what somebody else carries, a fifth of the triangles and few draws.
export function firearm(k,{far=false,tier=8}={}){
 const defer=far||(isCurtain()&&!ownedGuns.has(k))
 const r=rack(k,true,defer?PRI.TOWN:PRI.URGENT,defer),{parts,points,box}=cast[k],group=new T.Group(),pieces={},meshes=[]
 group.name=k
 function hang(r,parts,name,offset,scale=1){
  const pin=new T.Group(),mesh=new T.Mesh((far?r.far:r.near)[name],r.material),at=parts[name].at
  pin.name=name;pin.position.set(...at);mesh.position.set(-at[0],-at[1],-at[2]);mesh.castShadow=mesh.receiveShadow=far;mesh.frustumCulled=far
  if(offset)pin.position.multiplyScalar(scale).add(offset)
  pin.userData.home=pin.position.clone();pin.add(mesh);group.add(pin);pieces[name]=pin;meshes.push(mesh)
  if(loose.has(name)||name==='blade')pin.visible=false
  // The jaws of the flintlock were modelled for thicker fingers than ours.
  if(name==='cock'||name==='frizzen')pin.scale.set(.74,.9,.9)
  pin.scale.multiplyScalar(scale)
 }
 for(const name in far?r.far:r.near)hang(r,parts,name)
 const trim=flintlock(k)?furniture(group,k,far,tier):null
 const body=pieces.body.children[0]
 const lod=far?'far':'near'
 group.fitTier=t=>{
  trim?.(t)
  body.material=stock(r,t)
  body.geometry=t===13&&r.octagonal?r.octagonal[lod]:r[lod].body
 }
 group.fitTier(tier)
 if(converted(k)){
  const lock=rack('musket',true,defer?PRI.TOWN:PRI.URGENT,defer),small=k==='pistol'
  const scale=small?.67:1
  const offset=V([small?.004:.005,points.muzzle[1]-.037*scale,small?.003:0])
  for(const name of ['cock','frizzen'])hang(lock,cast.musket.parts,name,offset,scale)
  if(!far)hang(lock,cast.musket.parts,'charge')
 }
 return {k,group,parts:pieces,meshes,points:Object.fromEntries(Object.entries(points).map(([q,p])=>[q,V(p)])),length:box[1][2]-box[0][2],blade:pieces.blade||new T.Group()}
}
