import {warmLayout} from './webgpu/warmLayout.js'
import * as T from 'three'
import {transcoder} from './surfaces.js'
import {asset} from './asset.js'
import {bump,enqueue,PRI} from './streamQueue.js'
import {carry} from './optics.js'
import {burning} from './flames.js'
// The car, the carts and the floatplane as they were built. The models are made
// after free ones, and public/rides/CREDITS.md says whose. Everything here is
// measured on the model itself, in metres from its middle on the ground, or for
// the floatplane from the water she sits on. Forward is -z.
export const fits={
 car:{box:[1.1,2.05,1.95],
  wheels:[[-.821,.404,-1.255,-1],[.817,.404,-1.255,1],[-.82,.404,1.254,-1],[.816,.404,1.254,1]],
  hip:[-.24,1.19,.28],thigh:1.36,calf:-.98,helm:{at:[-.222,1.395,-.053],tilt:.8203,r:.158},
  lamps:[[-.41,.895,-1.44,2.6],[.41,.895,-1.44,2.6],[-.42,.65,1.58,.7]],vent:[.34,.36,1.62]},
 buggy:{box:[1,2.4,1.5],
  wheels:[[-.722,.526,-.761,-1],[.722,.526,-.761,1],[-.722,.563,.76,-1],[.722,.563,.76,1]],
  hip:[.21,1.375,.29],thigh:1.42,calf:-1.02,hands:[[.12,1.56,-.12],[.3,1.56,-.12]],over:[0,1.4,-.83],
  shafts:{z:-.805,y:9,pivot:-.761,horse:-2.3,hook:[.261,.714,-1.294],spread:.0655,lift:[.012,.013,0]},lamps:[[-.418,1.13,-.69,1.7],[.418,1.13,-.69,1.7]]},
 carriage:{box:[1.1,3.4,2.1],
  wheels:[[-.665,.623,-1.254,-1],[.665,.623,-1.254,1],[-.73,.76,1.256,-1],[.73,.76,1.256,1]],
  hip:[.3,2.01,-.72],thigh:1.38,calf:-1.0,hands:[[.2,2.19,-1.12],[.4,2.19,-1.12]],over:[0,2.14,-1.8],
  shafts:{z:-1.78,y:1.1,pivot:-1.254,horse:-3.2,hook:[.299,1.007,-2.303],spread:.0205,lift:[-.02,-.02,-.02]},lamps:[[-.61,2.36,-.44,2.2],[.61,2.36,-.44,2.2]]},
 plane:{box:[5.2,3.4,5.9],lamps:[[-1.16,.325,-2.58,2.2],[1.16,.325,-2.58,2.2]],hip:[0,1.89,1.58],thigh:1.25,calf:-.62,stick:[0,2.13,1.27],lever:[-.285,2.11,1.23],vent:[0,3.2,.05]}
}
const names=['.glb','.1.glb','.2.glb'],shelves=new Map()
let gpu,reader
export function bringRides(renderer,mail=false){
 gpu=renderer
 if(mail)requestRide('plane')
}
// When someone asks for a vehicle, get its outline on the ground before
// the other distant details. Its close model follows by the usual route.
export function requestRide(kind){
 if(!fits[kind])return
 level(kind,2)
 bump('ride:'+kind+':2',PRI.FIRST)
}
const loader=()=>reader??=Promise.all([import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js')]).then(([{GLTFLoader},{MeshoptDecoder}])=>(()=>{const m=new T.LoadingManager();m.setURLModifier(asset);return new GLTFLoader(m).setKTX2Loader(transcoder(gpu)).setMeshoptDecoder(MeshoptDecoder)})())
// The shafts belong to the front axle and turn with it. They are the pieces of
// the body that lie wholly ahead of a line.
function part(mesh,scene,{z,y,pivot,horse,hook,spread,lift},lod){
 const g=mesh.geometry,p=g.attributes.position,index=g.index.array,n=p.count,up=new Uint32Array(n),same=new Map(),v=new T.Vector3()
 mesh.updateWorldMatrix(true,false)
 const find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},far=new Float32Array(n).fill(-1e9),high=new Float32Array(n).fill(-1e9)
 for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);const key=v.x+','+v.y+','+v.z,at=same.get(key);if(at==null)same.set(key,i);up[i]=at??i}
 for(let i=0;i<index.length;i+=3){const a=find(index[i]);up[find(index[i+1])]=a;up[find(index[i+2])]=a}
 for(let i=0;i<n;i++){const r=find(i);v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);far[r]=Math.max(far[r],v.z);high[r]=Math.max(high[r],v.y)}
 const lots=[[],[]];for(let i=0;i<index.length;i+=3){const r=find(index[i]);lots[+(far[r]<z&&high[r]<y)].push(index[i],index[i+1],index[i+2])}
 if(!lots[1].length)return
 // Open out the curved shafts to pass through the leather tugs. Keep the
 // crossbar, swingletree and all their fittings in their original positions.
 const inv=mesh.matrixWorld.clone().invert(),fit=new T.BufferAttribute(new Float32Array(n*3),3)
 for(let i=0;i<n;i++){
  const r=find(i);v.fromBufferAttribute(p,i)
  if(far[r]<z&&high[r]<y){
   v.applyMatrix4(mesh.matrixWorld)
   const w=T.MathUtils.smoothstep(hook[2]-.05-v.z,0,hook[2]-horse-.25)
   v.x+=Math.sign(v.x)*spread*w;v.y+=lift[lod]*w
   v.applyMatrix4(inv)
  }
  fit.setXYZ(i,v.x,v.y,v.z)
 }
 g.setAttribute('position',fit)
 const own=list=>{const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(new T.BufferAttribute(new Uint32Array(list),1));o.computeBoundingSphere();return o}
 const node=new T.Group(),front=new T.Mesh(own(lots[1]),mesh.material);node.name='shafts';node.position.z=pivot
 front.applyMatrix4(mesh.matrixWorld);front.position.z-=pivot;node.add(front);mesh.geometry=own(lots[0]);scene.add(node)
}
async function open(kind,i){
 const run=async()=>(await loader()).loadAsync('/rides/'+kind+names[i])
 const {scene}=await (typeof document==='undefined'?run():enqueue({key:'ride:'+kind+':'+i,priority:PRI.TOWN,afterCurtain:kind!=='plane'||i!==2,track:false,run})),bodies=[]
 scene.traverse(o=>{
  if(!o.isMesh)return
  const glass=o.material.name==='glass';o.castShadow=!glass;o.receiveShadow=true;o.isGoods=true;o.renderOrder=glass?3:0
  if(!glass){for(const k of ['map','normalMap','roughnessMap','aoMap'])if(o.material[k])o.material[k].anisotropy=i?4:8;if(o.parent?.name==='body'||o.parent?.parent?.name==='body')bodies.push(o)}
  else{o.material.depthWrite=false;o.material.opacity=.055;o.material.roughness=.03}
 })
 const shafts=fits[kind]?.shafts;if(shafts)for(const m of bodies)part(m,scene,shafts,i)
 return scene
}
// Every copy of a model shares it. A level is fetched when somebody first comes
// near enough to need it, and the next best stands in for it meanwhile.
function level(kind,i){
 const key=kind+i;let s=shelves.get(key)
 if(!s&&!gpu)return null
 if(!s){s={scene:null};shelves.set(key,s);open(kind,i).then(o=>s.scene=o,e=>console.warn('No '+kind,e.message))}
 return s.scene
}
const ready=(kind,i)=>shelves.get(kind+i)?.scene
function best(kind,d){
 const want=d<17?0:d<62?1:2;level(kind,want)
 return [want,want+1,want+2,want-1,want-2].find(k=>k>=0&&k<3&&ready(kind,k))
}
// The two halves of the leatherwork meet over the shoulder. Blend across
// that join like the horse skin so neither end pulls free at a gallop.
const skins=new WeakMap()
function fitPoint(v,w,saddle){
 const shoulder=.86*T.MathUtils.smoothstep(-v.z,-.18,.41)
 const collar=shoulder*T.MathUtils.smoothstep(v.y,1.35,1.72)
 w.set(1-shoulder,shoulder-collar,collar)
 // Give the coat room below the breeching and shorten the stirrup leathers.
 v.x*=1+.024*T.MathUtils.smoothstep(.39-Math.abs(v.x),0,.09)
 const tread=saddle?T.MathUtils.smoothstep(Math.abs(v.x),.245,.345):0
 v.y+=T.MathUtils.lerp((v.y-1.24)*.022*(1-T.MathUtils.smoothstep(Math.abs(v.x),.32,.365)),.15*T.MathUtils.smoothstep(1.24-v.y,0,.34),tread)
 v.z+=.055*T.MathUtils.smoothstep(v.z,.76,1.02)*T.MathUtils.smoothstep(1.42-v.y,0,.24)
}
const point=new T.Vector3(),weightsAt=new T.Vector3(),partPoint=new T.Vector3()
export function harnessPoint(animal,target,x,y,z){
 const sk=animal.mesh.skeleton
 point.set(x,y,z);fitPoint(point,weightsAt,false)
 target.setScalar(0)
 for(let j=0;j<3;j++){
  const weight=weightsAt.getComponent(j)
  if(!weight)continue
  const bone=sk.bones[j]
  target.addScaledVector(bone.localToWorld(partPoint.copy(point).applyMatrix4(sk.boneInverses[j])),weight)
 }
 return target
}
function fitted(o,animal,saddle){
 const skeleton=animal.mesh.skeleton
 let g=skins.get(o.geometry)
 if(!g){
  g=o.geometry.clone()
  const p=g.attributes.position,n=p.count,v=new T.Vector3()
  const pos=new T.BufferAttribute(new Float32Array(n*3),3),ids=new T.Uint16BufferAttribute(new Uint16Array(n*4),4),weights=new T.Float32BufferAttribute(new Float32Array(n*4),4)
  const [hips,chest,neck]=['hips','chest','neck'].map(k=>skeleton.bones.indexOf(animal.bones[k]))
  for(let j=0;j<n;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld)
   fitPoint(v,weightsAt,saddle)
   ids.setXYZW(j,hips,chest,neck,0);weights.setXYZW(j,weightsAt.x,weightsAt.y,weightsAt.z,0)
   pos.setXYZ(j,v.x,v.y,v.z)
  }
  g.setAttribute('position',pos);g.setAttribute('skinIndex',ids);g.setAttribute('skinWeight',weights)
  g.computeBoundingSphere();skins.set(o.geometry,g)
 }
 const m=new T.SkinnedMesh(g,o.material)
 m.bind(skeleton,animal.mesh.bindMatrix);m.castShadow=m.receiveShadow=m.isGoods=true
 m.boundingSphere=animal.mesh.boundingSphere;m.matrixAutoUpdate=false
 return m
}
// Match the padded, quantised bridle and the floating point positions of
// its fitted harness. Only the latter follows the horse's skeleton.
export function warmHarness(scene){
 const coat=new T.MeshStandardMaterial()
 for(const fitted of [false,true]){
  const g=new T.BufferGeometry()
  const packed=(Type,normal)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Type(4),4),3,0,normal)
  g.setAttribute('position',fitted?new T.Float32BufferAttribute([0,0,0],3):packed(Uint16Array,false))
  g.setAttribute('normal',packed(Int16Array,true))
  g.setAttribute('uv',new T.Uint16BufferAttribute([0,0],2,true))
  g.setIndex([0])
  const mesh=fitted?new T.SkinnedMesh(g,coat):new T.Mesh(g,coat)
  if(fitted){
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,0,0,0],4))
   g.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0],4))
   mesh.bind(new T.Skeleton([new T.Bone()]))
  }
  mesh.castShadow=mesh.receiveShadow=true
  warmLayout(scene,mesh)
 }
}
export function dressHorse(animal,ridden){
 const pieces=['bridle',ridden?'saddle':'harness'].map(kind=>{
  const levels=[];let shown
  level(kind,2)
  return d=>{
   const i=best(kind,d)
   if(i==null||shown===i)return false
   if(!levels[i]){
    const scene=ready(kind,i),group=levels[i]=new T.Group()
    group.name=kind
    if(kind==='bridle'){
     for(const name of ridden?['bridle']:['bridle','blinkers']){
      const node=scene.getObjectByName(name).clone()
      node.position.set(0,0,0);group.add(node)
     }
     animal.bones.head.add(group)
    }else{
     scene.updateMatrixWorld()
     scene.traverse(o=>{if(o.isMesh)group.add(fitted(o,animal,kind==='saddle'))})
     animal.mesh.add(group)
    }
    group.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false})
   }
   if(shown!=null){levels[shown].visible=false;levels[shown].matrixWorldAutoUpdate=false}
   levels[i].visible=true;levels[i].matrixWorldAutoUpdate=true;shown=i
   return true
  }
 })
 // A nearby rider can be on screen long before the town has finished
 // loading. Bring the horse and the first set of tack up with them.
 let close=false
 return d=>{
  if(!close&&d<20){
   close=true
   bump('beast:horse',PRI.FIRST)
   bump('ride:bridle:2',PRI.FIRST)
   bump(ridden?'ride:saddle:2':'ride:harness:2',PRI.FIRST)
  }
  let changed=false
  for(const show of pieces)if(show(d))changed=true
  return changed
 }
}
// Glass stays bright even when the camera is inside the halo. All lenses
// on one vehicle share a draw. They never enter either sun shadow pass.
const lens=new T.SphereGeometry(.072,10,6),lit=new T.MeshBasicMaterial({color:0xffdc86,toneMapped:false})
function lanterns(lamps){
 const glass=new T.InstancedMesh(lens,lit,lamps.length),at=new T.Matrix4()
 lamps.forEach(([x,y,z],i)=>glass.setMatrixAt(i,at.makeTranslation(x,y,z)))
 glass.name='Lantern glass';glass.matrixAutoUpdate=false
 const glow=burning(lamps.map(([x,y,z,w])=>['halo',x,y,z,w]))
 glow.userData.moves=true;glow.matrixAutoUpdate=false;glow.add(glass)
 return glow
}
const kinNames=['shafts','helm','prop','rudder','elevator','aileron_l','aileron_r','wheel_fl','wheel_fr','wheel_rl','wheel_rr']
export function ride(kind,finish){
 const root=new T.Group(),own=[],{box:[x,y,z],lamps}=fits[kind];let shown=-1,nodes={},glow
 root.matrixAutoUpdate=false
 carry(root,x,y,z,kind==='plane'?-.4:-.05)
 level(kind,2)
 return {root,get ready(){return shown>=0},
  // d: how far the eye is. Puts out the finest level that has come.
  near(d,dark=0){
   let changed=false
   const i=best(kind,d)
   if(i!=null&&i!==shown){
    if(!own[i]){
     const copy=own[i]=shelves.get(kind+i).scene.clone();finish?.(copy)
     const kin=copy.kin=Object.fromEntries(kinNames.map(k=>[k,copy.getObjectByName(k)]).filter(([,o])=>o))
     const moving=new Set(Object.values(kin))
     copy.traverse(o=>{if(!moving.has(o)){o.updateMatrix();o.matrixAutoUpdate=false}})
     root.add(copy)
    }
    for(const [k,o] of own.entries())if(o){o.visible=k===i;o.matrixWorldAutoUpdate=k===i}
    shown=i;nodes=own[i].kin;changed=true
   }
   if(lamps&&dark&&!glow){glow=lanterns(lamps);root.add(glow);changed=true}
   if(glow){
    const on=!!dark
    if(glow.visible!==on){glow.visible=on;glow.matrixWorldAutoUpdate=on;changed=true}
   }
   return changed
  },
  turn(name,f){const o=nodes[name];if(o)f(o)},
  dispose(){glow?.children[0].dispose();glow?.geometry.dispose();root.removeFromParent()}}
}
// Sits somebody down. at: where the hips go. Everything a hand takes hold of
// is given where it is on the vehicle.
const P=new T.Vector3(),D=new T.Vector3(),M=new T.Matrix4()
export function sit(person,at,{thigh=1.48,calf=-1.31,apart=.12,lean=0,roll=0,first=false}={}) {
 const {group,bones:b}=person,size=person.size||1
 // From the driver's own seat there are arms and knees, and no back of a head.
 b.head.scale.setScalar(first?.001:1)
 group.rotation.set(lean,0,roll);P.set(0,-.93*size,0).applyEuler(group.rotation);group.position.set(at[0]+P.x,at[1]+P.y,at[2]+P.z);group.updateMatrix()
 for(const s of [-1,1]){b['thigh'+s].rotation.set(thigh,0,s*apart);b['calf'+s].rotation.x=calf;b['foot'+s].rotation.x=.08}
}
export function take(person,s,at,way=[0,0,-1],w=1){
 M.copy(person.group.matrix).invert();P.set(...at).applyMatrix4(M);D.set(...way).transformDirection(M)
 person.hold(s,P,D,w)
}
