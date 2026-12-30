import * as T from 'three/webgpu'
import {positionGeometry,smoothstep,mix,uniform,attribute,Fn,mat3,modelViewMatrix,varying,varyingProperty,vec2,vec3,vec4} from 'three/tsl'
import {seeded} from '../../shared/rules.js'
import {moving} from './land.js'
import {painted} from './water.js'
import {cloud} from './waterSpray.js'

const {sin,cos,abs,min,max}=Math

// A rising face hitting the stem forces water up over the planks.
// Measure the closing speed along the actual course, so running with
// the same wave gives a much smaller splash than meeting it head on.
export function bowStrike(wave,x,z,yaw,speed,length,t){
 if(!wave||abs(speed)<.32)return 0
 const dx=sin(yaw),dz=-cos(yaw),stem=length*.44
 x+=dx*stem;z+=dz*stem
 const h=wave(x,z,t),ahead=wave(x+dx*speed*.18,z+dz*speed*.18,t+.18)
 return min(1,max(0,(ahead-h-.064)*3.1))*min(1,abs(speed)*.32)
}

// The tide mark stays on the timber as she rolls. A breaking wave
// darkens the foredeck for longer than the spray hangs in the air.
export function wetBoards(m,spray,half){
 const base=m.kw||{},p=positionGeometry
 const wet=spray?uniform(0).onFrameUpdate(()=>spray.wet):null
 const grain=p.z.mul(4.6).add(p.x.mul(3.3)).sin().mul(.032)
 const crest=wet?wet.mul(smoothstep(-.24,.69,p.z.div(-half).add(grain))):
  smoothstep(.06,.36,p.y.add(grain,p.z.mul(1.3).sin().mul(.037))).oneMinus()
 const band=base.tide?crest.mul(base.tide):crest
 m.kw={...base,key:(base.key||'wood')+(wet?' spray':' waterline'),
  colour:q=>(base.colour?.(q)??q.colour).mul(band.mul(-.38).add(1)),
  rough:q=>mix(base.rough?.(q)??q.rough,.23,band)}
 return m
}

export const scuppers=[-.732,-.577,-.351]

// The breaking lip starts at the actual gunwale. Water which made it
// over the rail takes a moment to find the scuppers in the waist.
export function greenWater(k){
 const random=seeded(327),sites=[],paths=[],seeds=[]
 for(const side of [-1,1]){
  for(let i=0;i<360;i++){
   const t=-.977+.179*random(),h=k.wall(t),p=k.outer(side,t,h,.055)
   const mist=i%5===0,flight=.71+random()*.58
   sites.push(...p,h)
   paths.push(-p[0]*(.38+random())+1.3*(random()-.5),4.905*flight*flight,flight*(2.1+random()*3),Math.round(256/flight)/256)
   seeds.push(random(),mist?.34+random()*.623:.023+random()**3*.123,+mist,0)
  }
  for(let i=0;i<168;i++){
   const t=scuppers[i%3]+(random()-.5)*.20/k.half,p=k.outer(side,t,.072,.132)
   const flight=Math.sqrt((p[1]+.34)/4.905)
   sites.push(...p,p[1]+.34)
   paths.push(side*flight*(.36+random()**2*.78),p[1]+.34,flight*(.28+random()*.41),Math.round(256/flight)/256)
   seeds.push(random(),.027+random()*.052,0,1)
  }
 }
 const geo=cloud(sites.length/4)
 for(const [name,list] of [['site',sites],['path',paths],['seed',seeds]])geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(list),4))
 const material=painted('Green water',{transparent:true,depthWrite:false})
 const clock={value:0},state=uniform(new T.Vector4()),alpha=varyingProperty('float')
 const site=attribute('site','vec4'),path=attribute('path','vec4'),seed=attribute('seed','vec4')
 material.positionNode=moving(clock,time=>{
  const mist=seed.z,drain=seed.w,f=path.w.mul(time).add(seed.x).fract().toVar()
  const slosh=time.mul(Math.PI*440/256).add(site.z.mul(3.8),site.x.mul(1.4)).sin().mul(.43).add(.67)
  const power=mix(state.x,state.y.mul(slosh),drain)
  const arc=path.y.mul(f,f.oneMinus()),wind=state.z.mul(f,f,mist.add(.4),drain.oneMinus())
  const p=site.xyz.add(vec3(path.x.mul(f).add(wind),arc.sub(site.w.mul(f)),path.z.mul(f))).toVar()
  const view=mat3(modelViewMatrix)
  const speed=view.mul(vec3(path.x,path.y.mul(f.mul(-2).add(1)).sub(site.w),path.z))
  const axis=speed.xy.add(.001).normalize()
  const span=seed.y.mul(f.mul(mist).add(1))
  const trail=span.add(speed.xy.length().mul(.018,drain.mul(3.8).add(1),mist.oneMinus()))
  const offset=axis.mul(positionGeometry.y,trail).add(vec2(axis.y,axis.x.negate()).mul(positionGeometry.x,span))
  const depth=modelViewMatrix.mul(vec4(p,1)).z.negate()
  alpha.assign(power.mul(mix(.76,.042,mist),smoothstep(0,.09,f),smoothstep(.76,1,f).oneMinus(),smoothstep(.25,1.24,depth)))
  return p.add(vec3(offset,0).mul(view))
 })
 const q=varying(positionGeometry.xy.mul(2))
 material.outputNode=Fn(()=>{
  const a=q.dot(q).oneMinus().max(0).pow2().mul(alpha)
  a.lessThan(.003).discard()
  return vec4(vec3(.67,.78,.79).mul(state.w),a)
 })()
 const mesh=new T.Mesh(geo,material)
 mesh.name='Green water';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=-6
 let pressure=0,drain=0
 function update(t,dt,hit,cross,day,near){
  pressure=max(hit,pressure*Math.exp(-dt*3.6))
  drain+=(pressure-drain)*(1-Math.exp(-dt*(pressure>drain?2.4:.83)))
  mesh.visible=near&&max(pressure,drain)>.032
  clock.value=t%256
  state.value.set(pressure,drain,cross*1.37,.044+day*.83)
 }
 return {mesh,update}
}
