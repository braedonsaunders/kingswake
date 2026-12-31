import * as T from 'three/webgpu'
import {Fn,attribute,uniform,vec2,vec3,vec4,cameraPosition,positionGeometry,positionWorld,uv,smoothstep,varyingProperty} from 'three/tsl'
import {district} from '../shared/streets.js'
import {smokeLight} from './webgpu/smokeLight.js'
import {haze,noise,sunDir} from './webgpu/lightField.js'
import {moving} from './webgpu/land.js'

// At sea the separate puffs from the flues merge into a single trail
// over each inn. One ribbon per hearth, in one draw for the whole lake.
export function plumes(chart,clock){
 const sites=[]
 for(const port of chart.ports){
  const town=district(chart,port)
  for(const lot of town.lots){
   if(lot.use!=='inn')continue
   const p=town.world(lot.x,lot.z)
   sites.push(p.x,lot.y+3*lot.floors+4,p.z,(lot.seed>>>0)%73)
  }
 }
 const geometry=new T.InstancedBufferGeometry(),strip=new T.PlaneGeometry(1,1,1,8)
 geometry.setIndex(strip.index)
 Object.assign(geometry.attributes,strip.attributes)
 geometry.setAttribute('hearth',new T.InstancedBufferAttribute(new Float32Array(sites),4))
 geometry.instanceCount=sites.length/4
 const mat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const root=attribute('hearth','vec4'),wind=uniform(clock.heading.value)
 const fade=varyingProperty('float'),fume=varyingProperty('vec2')
 mat.positionNode=Fn(()=>{
  const delta=root.xz.sub(cameraPosition.xz),range=delta.length()
  const across=vec2(delta.y.negate(),delta.x).div(range.max(1))
  const h=uv().y
  fade.assign(smoothstep(390,1250,range).mul(smoothstep(6800,9100,range).oneMinus()))
  return moving(clock.time,t=>{
   const phase=t.mul(.34).sub(h.mul(7)).add(root.w)
   const breadth=h.mul(22).add(2.4)
   const x=positionGeometry.x.mul(breadth).add(phase.sin().mul(h,2.7))
   const drift=wind.mul(h.pow2(),34).add(across.mul(x))
   fume.assign(vec2(uv().x.mul(.11).add(root.w),h.mul(.51).sub(t.mul(.024))))
   const height=h.mul(root.w.mod(15).add(31))
   return root.xyz.add(vec3(drift.x,height,drift.y).mul(fade.greaterThan(0).select(1,0)))
  })
 })()
 mat.outputNode=Fn(()=>{
  const q=uv(),patch=noise.sample(fume)
  const radius=q.x.sub(.5).add(patch.r.sub(.5).mul(.4)).abs()
  const body=smoothstep(.02,.49,radius).oneMinus().mul(smoothstep(0,.12,q.y),q.y.oneMinus())
  const light=positionWorld.sub(cameraPosition).normalize().dot(sunDir).clamp()
  const dye=smokeLight(.35,light.pow4()).mul(.52)
  return vec4(haze(dye,positionWorld),body.mul(patch.g,fade,.88))
 })()
 const mesh=new T.Mesh(geometry,mat)
 mesh.name='Woodsmoke over the harbour'
 mesh.frustumCulled=false
 return mesh
}
