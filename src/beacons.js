import * as T from 'three/webgpu'
import {Fn,vec3,vec4,float,max,uniform,attribute,positionGeometry,modelViewMatrix,positionPrevious,velocity} from 'three/tsl'
import {clearSweep,sweepLight} from './webgpu/beaconLight.js'
import {warren,posts} from '../shared/sluice.js'
import {sites,toWorld} from '../shared/sites.js'

function light(name,power,tint){
 const m=new T.NodeMaterial()
 m.name=name
 m.transparent=true;m.depthWrite=m.fog=false;m.blending=T.AdditiveBlending
 m.uniforms={power,tint}
 return m
}

// Express the offset of a camera-facing card in the object's frame, so
// three can apply both the current and previous transforms for motion.
function billboard(place){
 return Fn(builder=>{
  function at(view){
   const {centre,offset}=place(view)
   const along=v=>offset.dot(v).div(v.dot(v).max(1e-10))
   return centre.add(vec3(along(view.element(0).xyz),along(view.element(1).xyz),along(view.element(2).xyz)))
  }
  if(builder.needsPreviousData())positionPrevious.assign(at(velocity.previousCameraViewMatrix.mul(velocity.previousModelWorldMatrix)))
  return at(modelViewMatrix)
 })()
}

// Lights that carry. A lit tower is seen from the far shore long before any of
// its stone is, so these are drawn on their own at any distance.
const lenses=new WeakMap()

// A light that stays the size of a star however far off it is.
function halo(power,tint,size,centre){
 const m=light('Far light',power,tint),q=positionGeometry.xy
 m.positionNode=billboard(view=>{
  const v=view.mul(vec4(centre,1)).xyz,w=max(size.abs(),v.z.mul(size.lessThan(0).select(-.018,-.011)))
  // A cut lens sits inside the glass. Place its glint on the outer face.
  const pull=size.lessThan(0).select(size.mul(-.32).div(v.length().max(1)).min(.4),.015)
  const offset=vec3(q.mul(w,pull.oneMinus()),0).sub(v.mul(pull))
  return {centre,offset:power.greaterThan(.0005).select(offset,vec3(0))}
 })
 m.outputNode=Fn(()=>{
  const d=q.dot(q).mul(4)
  d.greaterThan(1).discard()
  const soft=size.lessThan(0).select(d.mul(-5).exp(),1)
  const a=float(.045).div(d.add(.03)).sub(.0437).max(0).mul(power,soft)
  return vec4(tint.mul(a,1.6).add(a.pow2().mul(.8)),1)
 })()
 return m
}
export function glowball(hex,size=15){
 const m=halo(uniform(0),uniform(new T.Color(hex)),uniform(size),vec3(0))
 const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.frustumCulled=false;o.renderOrder=6;o.name='Far light'
 return o
}

export function makeBeacons(scene,g){
 const pairs=sites.flatMap(s=>[s.beacon||[]].flat().map(o=>[s,o]))
 for(const z of posts)pairs.push([{index:z,x:warren.x,y:0,z,c:1,n:0},{y:5.48,size:5.4,colour:0xff8822,flame:true,bay:true}])
 const n=pairs.length
 // All site halos share one instanced draw so distant lights cost a single call.
 const at=new Float32Array(n*3),tint=new Float32Array(n*3),size=new Float32Array(n),pow=new Float32Array(n),col=new T.Color()
 const list=pairs.map(([s,o],i)=>{
  const p=toWorld(s,o.x||0,o.z||0),y=s.y+o.y
  at[i*3]=p.x;at[i*3+1]=y;at[i*3+2]=p.z
  col.set(o.colour);tint[i*3]=col.r;tint[i*3+1]=col.g;tint[i*3+2]=col.b
  // A negative diameter marks a recessed lens in the shared glint batch.
  size[i]=o.sweep?-(o.size||15)*(s.settle?.floating?.085:.25):o.size||15
  return {s,o,source:new T.Vector3(p.x,y,p.z),lit:0}
 })
 const base=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=base.index;geo.setAttribute('position',base.attributes.position);geo.instanceCount=n;base.dispose()
 geo.setAttribute('at',new T.InstancedBufferAttribute(at,3))
 geo.setAttribute('tint',new T.InstancedBufferAttribute(tint,3))
 geo.setAttribute('size',new T.InstancedBufferAttribute(size,1))
 const powAttr=new T.InstancedBufferAttribute(pow,1);powAttr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('power',powAttr)
 const mat=halo(attribute('power','float'),attribute('tint','vec3'),attribute('size','float'),attribute('at','vec3'))
 const halos=new T.Mesh(geo,mat);halos.frustumCulled=false;halos.renderOrder=6;halos.name='Far lights';halos.matrixAutoUpdate=false
 if(n)scene.add(halos)
 const pos=new T.Vector3()
 return (dt,eye)=>{
  const night=1-(g.day??1),open=g.w?.province?.sites?.open||{}
  let any=false,dirty=false,closest=Infinity
  clearSweep()
  for(let i=0;i<n;i++){
   const q=list[i]
   if(q.o.bay&&eye&&q.source.distanceToSquared(eye)>870**2){if(pow[i]){dirty=true;pow[i]=0}continue}
   q.lit=q.o.bay?1:T.MathUtils.damp(q.lit,!q.o.gate||open[q.s.id+'.'+q.o.gate]?1:0,.7,dt)
   const on=q.lit>.01,flicker=q.o.flame?1+.13*Math.sin(g.clock*9.1+q.s.index)+.08*Math.sin(g.clock*17.3):1
   const lens=q.o.sweep&&lenses.get(q.s)
   // Some towers only know the hill height once the survey arrives.
   const moved=q.o.sweep&&q.source.y!==q.s.y+q.o.y
   if(moved)q.source.y=q.s.y+q.o.y
   pos.copy(q.source)
   if(lens)lens.getWorldPosition(pos)
   if(lens||q.tracked||moved){
    geo.attributes.at.setXYZ(i,pos.x,pos.y,pos.z)
    geo.attributes.at.needsUpdate=true
    q.tracked=!!lens
   }
   const dist=eye?pos.distanceTo(eye):999
   // A flame seen from beside it is only as big as it is.
   const near=q.o.far?T.MathUtils.smoothstep(dist,120,260):q.o.flame?.14+.86*T.MathUtils.smoothstep(dist,14,95):1
   let val=on?q.lit*(q.o.night?night:.1+.9*night)*flicker*near:0
   if(q.o.bay){
    // Hold the amber through the last bright haze without whitening
    // the near lanterns or lifting the whole channel after dark.
    const haze=T.MathUtils.smoothstep(night,.03,.22)*(1-T.MathUtils.smoothstep(night,.48,.95))
    val*=1+(1.85+1.75*haze)*T.MathUtils.smoothstep(dist,75,320)
   }
   if(q.o.sweep&&eye){
    const power=on?q.lit*night**1.65:0
    const a=g.clock*q.o.sweep,dx=Math.cos(a),dz=-Math.sin(a),reach=q.o.reach||2600
    pos.sub(eye)
    const aim=Math.abs(pos.x*dx+pos.z*dz)/Math.max(.01,dist)
    const flash=T.MathUtils.smoothstep(aim,.988,.9999)**2
    val=power*(.5+7.6*flash)
    if(lens)lens.material.emissiveIntensity=power*(1.5+11*flash)
    if(power&&dist<reach&&dist<closest){
     closest=dist
     sweepLight(pos.x,pos.y,pos.z,power*(1-T.MathUtils.smoothstep(dist,reach*.75,reach)),dx,dz,reach,q.o.y,q.o.colour,flash)
    }
   }
   if(val>.0005)any=true
   if(Math.abs(val-pow[i])>1e-4||(!val&&pow[i])){pow[i]=val;dirty=true}
  }
  const lamp=g.searchLamp
  if(eye&&lamp?.lit){
   pos.set(lamp.x,lamp.y,lamp.z).sub(eye)
   if(pos.length()<Math.min(closest,70))sweepLight(pos.x,pos.y,pos.z,lamp.power,Math.sin(lamp.angle),Math.cos(lamp.angle),25,lamp.y,0xffbc60,0,(lamp.y+.59)/10)
  }
  halos.visible=any
  if(any&&dirty)powAttr.needsUpdate=true
 }
}

export function trackLens(site,glass){
 lenses.set(site,glass)
 return ()=>lenses.delete(site)
}
