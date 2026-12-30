import * as T from 'three/webgpu'
import {vec3,vec4,varying,uniform,smoothstep,step,max,positionWorld,normalViewGeometry,positionViewDirection} from 'three/tsl'

// Project half-metre rulings onto the actual piece. The shader uses local
// distances from the site so the fine lines stay still far from the origin.
export function buildGhost(){
 const ink=new T.Color(),origin=new T.Vector3()
 const material=new T.NodeMaterial()
 material.name='Building plan'
 material.transparent=material.polygonOffset=true
 material.polygonOffsetFactor=-1;material.fog=false
 const a=varying(positionWorld.sub(uniform(origin))).mul(2),w=a.fwidth()
 const line=smoothstep(vec3(0),w.add(.0001),a.add(.5).fract().sub(.5).abs()).oneMinus().mul(step(vec3(.0001),w))
 const grid=max(line.x,max(line.y,line.z)),face=normalViewGeometry.normalize()
 const rim=face.dot(positionViewDirection).abs().oneMinus().pow2()
 const light=face.dot(vec3(-.32,.75,.57)).mul(.34).add(.44)
 const colour=uniform(ink).mul(light.add(rim.mul(.6),grid.mul(.28))).add(rim.mul(.17))
 material.outputNode=vec4(colour,rim.mul(.25).add(.53,grid.mul(.17)))
 function apply(group){
  group.traverse(m=>{
   if(!m.isMesh)return
   if(m.userData.localMaterial){m.material.dispose();m.userData.localMaterial=false}
   m.material=material;m.castShadow=m.receiveShadow=false
   m.renderOrder=84
  })
 }
 function set(b,error,strip){
  origin.set(b.x,b.y,b.z)
  ink.setHex(error?0xff7057:strip?0xffb452:0x58ffda)
 }
 return {apply,set}
}
