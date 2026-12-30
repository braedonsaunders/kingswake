import {followActor} from './webgpu/livingBatches.js'
import {attribute,positionPrevious,uniform,smoothstep,vec2,vec3} from 'three/tsl'
import * as T from 'three'
import {single,whenReady} from './props.js'

// Walk towards the bill. The goose faces +x,+z in the scan, so the
// diagonal across its two feet runs the other way. Share one draw.
export function penBirds(root,kind,limit=36){
 const hen=kind==='hen',a=hen?1.36:2.19,x=Math.sin(a),z=-Math.cos(a)
 const poses=new T.InstancedBufferAttribute(new Float32Array(limit*4),4)
 let mesh,previous,dead=false
 whenReady(()=>{
  if(dead)return
  const bird=single(kind,{close:true}).children[0],base=bird.geometry,geo=new T.BufferGeometry()
  for(const k in base.attributes)geo.setAttribute(k,base.attributes[k])
  geo.setIndex(base.index);geo.setAttribute('pose',poses)
  const mat=bird.material.clone()
  previous=poses.clone()
  geo.setAttribute('previousPose',previous)
  const axis=uniform(new T.Vector2(x,z)),centre=uniform(hen?new T.Vector2(.016,.049):new T.Vector2(.059,.075))
  const size=uniform(hen?new T.Vector3(.4,.134,.052):new T.Vector3(.68,.24,.141))
  mat.defines={...bird.material.defines}
  mat.kw={...bird.material.kw,key:'fowl',place:({position:p})=>{
   const h=p.y.div(size.x),side=p.xz.sub(centre).dot(vec2(axis.y.negate(),axis.x)).sign()
   const step=pose=>{
    const foot=smoothstep(.11,.36,h).oneMinus().mul(pose.y),dip=smoothstep(.55,.96,h).mul(pose.w)
    const move=axis.mul(pose.x.mul(side,foot,.065).add(dip.mul(size.z)))
    return p.add(vec3(move.x,pose.z.mul(side).max(0).mul(.046,foot).sub(dip.mul(size.y)),move.y))
   }
   positionPrevious.assign(step(attribute('previousPose','vec4')))
   return step(attribute('pose','vec4'))
  }}
  mesh=new T.InstancedMesh(geo,mat,limit);mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true
  followActor(mesh,7,{axis:axis.value,centre:centre.value,size:size.value})
  root.add(mesh)
 })
 const local=new T.Object3D()
 return {
  add(seed,size){
   const group=new T.Object3D();group.scale.setScalar(size)
   let step=seed*12
   return {kind,group,dispose(){},update(t,dt,v,want,d,index){
    if(!mesh||index>=limit)return
    // A planted foot travels back exactly the distance the bird
    // moves forward. The lifted foot returns over the other half.
    const stride=Math.min(1,v*2)
    if(stride>0)step+=v*dt*Math.PI/(.13*stride*size)
    const travel=2/Math.PI*Math.asin(Math.sin(step))
    const sl=want.sleep||0,sit=want.sit||0
    local.position.set(0,Math.abs(Math.cos(step))*.005*v-.08*sit-.03*sl,0)
    local.rotation.set(-(want.graze||0)*.17-sit*.09-sl*.18,a-(want.look||0)*.41+sl*.22*(seed<.5?1:-1),Math.cos(step)*v*.095,'YXZ')
    local.updateMatrix();group.updateMatrix();local.matrix.premultiply(group.matrix)
    mesh.setMatrixAt(index,local.matrix)
    previous.copyAt(index,poses,index)
    poses.setXYZW(index,travel,stride,Math.cos(step),Math.max((want.graze||0)*(.65+.35*Math.sin(t*6)),sl*.45))
   }}
  },
  show(n){if(mesh){mesh.count=Math.min(n,limit);previous.needsUpdate=poses.needsUpdate=mesh.instanceMatrix.needsUpdate=true}},
  dispose(){dead=true;if(mesh){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()}}
 }
}
