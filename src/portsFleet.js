import {bearingIce,iceState} from '../shared/ice.js'
import {ride} from './webgpu/lakeMotion.js'
import {founder} from '../shared/marine.js'
import * as T from 'three'
import {sides} from './portsMason.js'
import {flag} from './portsStreet.js'
import {yard} from './shipwright.js'
import {yawl,ferry,lading} from './boatwright.js'
import {lay} from './cordage.js'
import {moorings} from '../shared/streets.js'
import {rings} from '../shared/fronts.js'
const {PI,sin,cos}=Math
const fastInIce={pitch:0,roll:0,y:0}
const fleetFrustum=new T.Frustum(),fleetProj=new T.Matrix4(),fleetEye=new T.Vector3()

// The same boards on a moored hull and a boat drying ashore.
export const boatMaterials=palette=>({...yard(),...palette})

// The fishing yawls and ferries of a town, riding on their warps. Hulls are
// instances of two boats, and each has its own gear aboard.
export function moor(site,palette,l){
 const list=[]
 const master=new T.Group();master.matrixAutoUpdate=false
 site.root.add(master);master.updateWorldMatrix(true,false);master.matrixWorldAutoUpdate=false
 let minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9
 for(const b of site.d.boats){
  if(b.x<minX)minX=b.x;if(b.x>maxX)maxX=b.x
  if(b.z<minZ)minZ=b.z;if(b.z>maxZ)maxZ=b.z
 }
 const boatBox=site.d.boats.length?new T.Box3(new T.Vector3(minX-6,-2,minZ-6),new T.Vector3(maxX+6,10,maxZ+6)):null
 // Take each warp to the nearest actual piling on this side of its
 // berth. Both ends of the yawl move with the same transform as the hull.
 const posts=[],piles=[]
 for(const pier of site.d.piers){
  for(const t of moorings(pier))for(const f of sides)posts.push(new T.Vector3(
   pier.x+f*(pier.w/2-.23),pier.y+.4+(pier.end-pier.y)*(t-.26)/pier.d,pier.front-t))
 }
 for(const q of rings(site.d.walks))piles.push(new T.Vector3(q.x,q.y,q.z))
 const ends=new Map()
 for(const boat of site.d.boats){
  const length=boat.rig?3.83:2.42
  const pair=[]
  for(const f of sides){
   const v=new T.Vector3(boat.x,1,boat.z+length*f)
   const post=(boat.front?piles:posts).reduce((a,b)=>v.distanceToSquared(a)<v.distanceToSquared(b)?a:b)
   const end=new T.Vector3(0,boat.rig?1.16:.8,f*length*(boat.side===1?-1:1))
   v.y=end.y+.06
   pair.push({post,end,rest:post.distanceTo(v)})
  }
  ends.set(boat,pair)
 }
 const wood=boatMaterials(palette),strand=new T.CylinderGeometry(.021,.021,1,7,1,true),bends=8
 const uv=strand.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.round(.5/(lay*.021)))
 strand.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(uv.count*3).fill(.86),3))
 const rope=new T.InstancedMesh(strand,wood.hemp,ends.size*2*bends)
 rope.castShadow=false;rope.frustumCulled=false
 rope.instanceMatrix.setUsage(T.DynamicDrawUsage)
 rope.name='Hemp lines'
 master.add(rope);rope.updateWorldMatrix(true,false);rope.matrixAutoUpdate=false;rope.matrixWorldAutoUpdate=false
 const pin=new T.Vector3(),up=new T.Vector3(0,1,0)
 const a=new T.Vector3(),b=new T.Vector3(),delta=new T.Vector3(),line=new T.Object3D()
 let warp=0
 function tie(boat,matrix){
  for(const {post,end,rest} of ends.get(boat)){
   pin.copy(end).applyMatrix4(matrix)
   const taut=T.MathUtils.smoothstep(pin.distanceTo(post),rest-.16,rest+.21)
   a.copy(pin)
   for(let j=1;j<=bends;j++){
    b.lerpVectors(pin,post,j/bends)
    b.y-=(.34-.3*taut)*sin(j*PI/bends)
    line.position.lerpVectors(a,b,.5)
    const len=delta.subVectors(b,a).length()
    line.quaternion.setFromUnitVectors(up,delta.normalize())
    line.scale.set(1,len+.008,1)
    line.updateMatrix()
    rope.setMatrixAt(warp++,line.matrix)
    a.copy(b)
   }
  }
 }
 for(const rig of [false,true]){
  const boats=site.d.boats.filter(b=>b.rig===rig)
  if(!boats.length)continue
  const b=(rig?yawl:ferry)(l)
  if(rig)flag(b,0,8.05,-.78,.95,1.5,l.trim)
  const meshes=[]
  for(const [key,data] of Object.entries(b.batches)){
   const mesh=new T.InstancedMesh(data.geometry(),wood[key],boats.length)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.name=rig?'Lake lateens':'Ferry boats'
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   meshes.push(mesh);master.add(mesh);mesh.updateWorldMatrix(true,false);mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false
  }
  list.push({meshes,boats,stations:boats.map(q=>site.d.world(q.x,q.z)),keys:boats.map(q=>'p'+site.d.port.id+'.'+site.d.boats.indexOf(q)),goods:b.goods,loads:[]})
 }
 // The flag material is already a separate instance batch. Rotate just
 // the cloth about the mast at z = -.78, retaining the yawl's pitch and roll.
 const p=new T.Object3D(),stream=new T.Matrix4(),pivot=new T.Matrix4().makeTranslation(0,0,.78)
 let last=-1
 return {
  update(t,eye,w,camera,sea,chart){
   const dist=Math.hypot(eye.x,eye.z)
   master.visible=dist<580
   if(!master.visible){master.matrixWorldAutoUpdate=false;last=-1;return}
   let inView=true
   if(last>=0&&boatBox&&camera){
    const edge=boatBox.distanceToPoint(fleetEye.set(eye.x,2,eye.z))
    if(edge>20){
     fleetFrustum.setFromProjectionMatrix(fleetProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(site.root.matrixWorld))
     inView=fleetFrustum.intersectsBox(boatBox)
    }
   }
   if(last>=0&&inView&&dist>90&&t>=last&&t-last<.05){master.matrixWorldAutoUpdate=false;return}
   if(inView)last=t
   let anyLoad=false
   const cast=dist<190
   rope.visible=inView&&Math.hypot(eye.x,eye.z-31)<128&&ends.size>0
   warp=0
   const ice=chart&&iceState(chart)?.level
   for(const {meshes,boats,stations,keys,goods,loads} of list){
    for(let i=0;i<boats.length;i++){
     const {x,z,phase,side,rig}=boats[i]
     const near=Math.hypot(eye.x-x,eye.z-z)<70
     if(!inView&&!near&&!loads[i])continue
     // Test the berth, never the moving bow. The hull and both warps
     // hold still together until that plate opens again.
     const fast=ice&&bearingIce(chart,stations[i].x,stations[i].z)
     const wave=fast?phase:t*1.88+phase
     const yaw=.024*cos(wave*.46)+(side===1?PI:0)
     p.position.set(x+side*(.12+.07*cos(wave*.69)),.06,z+.094*sin(wave*.44))
     const at=site.d.world(p.position.x,p.position.z)
     const motion=fast?fastInIce:ride(sea,at.x,at.z,site.d.yaw-yaw,rig?7.66:4.84,rig?2.2:1.62)
     // The fender stops the inboard swing. Outboard, the two
     // warps pull tight in turn as a crest passes down the berth.
     const tug=Math.tanh(motion.roll*7+motion.y*3)
     p.position.x+=side*Math.max(-.046,tug*.15)
     p.position.z+=Math.tanh(motion.pitch*8)*.14
     p.position.y+=motion.y
     p.rotation.set(motion.pitch,yaw+tug*.032,motion.roll,'YXZ')
     p.scale.setScalar((rig?.98:.91)+.055*sin(phase))
     const key=keys[i]
     const d=w?.province.damageAtSea?.[key]
     if(d){
      const a=founder(d,w.time,5)
      p.position.y-=a.drop;p.rotation.z+=a.roll
      if(d.sunk!=null&&w.time>d.sunk+9)p.scale.setScalar(0)
     }
     p.updateMatrix()
     if(near&&!loads[i]){
      const load=loads[i]=lading(rig,i,goods)
      load.matrixAutoUpdate=false;master.add(load)
     }
     if(loads[i]){loads[i].visible=near;loads[i].matrixWorldAutoUpdate=near;if(near){anyLoad=true;loads[i].matrix.copy(p.matrix);loads[i].matrixWorldNeedsUpdate=true}}
     if(!inView)continue
     if(rope.visible&&d?.sunk==null)tie(boats[i],p.matrix)
     if(rig){
      // +X on the flag, -Z on the chart. Undo the town's -yaw, the
      // boat's heading and the .16 radian cant baked into street flags.
      const angle=PI/2-(site.wind??0)+site.d.yaw-p.rotation.y-.16
      stream.makeRotationY(angle).setPosition(0,0,-.78).multiply(pivot).premultiply(p.matrix)
     }
     for(const mesh of meshes)mesh.setMatrixAt(i,mesh.material===palette.flag?stream:p.matrix)
    }
    if(inView)for(const mesh of meshes){mesh.castShadow=cast;mesh.instanceMatrix.needsUpdate=true}
   }
   master.matrixWorldAutoUpdate=anyLoad
   if(inView){rope.count=warp;if(rope.visible)rope.instanceMatrix.needsUpdate=true}
  },
  dispose(){
   for(const m of master.children)if(m.isInstancedMesh){m.geometry.dispose();m.dispose()}
   for(const {loads} of list)for(const load of loads)load?.traverse(o=>{if(o.isMesh&&!o.isGoods&&!o.geometry.userData.shared)o.geometry.dispose();if(!o.isGoods)o.release?.()})
   master.removeFromParent()
  }
 }
}
