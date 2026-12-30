import {MeshBasicNodeMaterial,AdditiveBlending,DoubleSide,NormalBlending,Color} from 'three/webgpu'
import {Fn,uniform,vec2,vec3,vec4,float,atan,mix,smoothstep,step,attribute,uv,varying,
 positionGeometry,positionLocal,positionPrevious,positionView,positionViewDirection,normalViewGeometry,materialEmissive,
 modelWorldMatrix,modelWorldMatrixInverse,cameraWorldMatrix,cameraPosition,cameraProjectionMatrix,screenSize} from 'three/tsl'
import {frames} from './places.js'
import {grain3} from './placesShips.js'

// Use the output hook so three writes motion into the second attachment too.
// Unlit glows are already in scene-linear light and have their own falloff.
function effect(name,values,colour,options={},place){
 const m=new MeshBasicNodeMaterial({name,fog:false,transparent:true,depthWrite:false,blending:AdditiveBlending,...options})
 const u=m.uniforms={}
 for(const [key,value] of Object.entries(values))u[key]=value?.isNode?value:uniform(value)
 m.outputNode=Fn(()=>colour(u))()
 if(place)m.positionNode=Fn(()=>place(u))()
 return m
}
const quad=()=>uv().mul(2).sub(1)
const p=positionGeometry
const origin=modelWorldMatrix[3].xyz
const local=world=>modelWorldMatrixInverse.mul(vec4(world,1)).xyz
const screenOffset=xy=>cameraWorldMatrix.mul(vec4(xy,0,0)).xyz
const square=x=>x.mul(x)
const wave=x=>x.sin().mul(.5).add(.5)
function moving(clock,pose){
 const pair=frames(clock)
 return ()=>{
  positionPrevious.assign(pose(pair.y))
  return pose(pair.x)
 }
}
const hash2=q=>q.dot(vec2(127.1,311.7)).sin().mul(43758.5).fract()
const mist=Fn(([q])=>{
 const i=q.floor(),a=q.fract(),f=a.mul(a,vec2(3).sub(a.mul(2)))
 return mix(mix(hash2(i),hash2(i.add(vec2(1,0))),f.x),mix(hash2(i.add(vec2(0,1))),hash2(i.add(1)),f.x),f.y)
})

export function lanternLight(clock){
 const site=attribute('site','vec4'),lamp=attribute('kind','float').lessThan(.5)
 const far=varying(site.xyz.distance(cameraPosition))
 const aim=cameraPosition.xz.sub(site.xz),l=aim.length(),to=aim.div(l.max(.01))
 const along=l.mul(site.y).div(site.y.add(cameraPosition.y.max(.5)))
 const len=l.mul(.8).min(site.y.mul(3).add(3,l.mul(.22))),wide=l.mul(.0042).add(.22)
 const road=vec3(site.x,.09,site.z).add(vec3(to.x,0,to.y).mul(along.add(p.y.add(.2).mul(len))),vec3(to.y.negate(),0,to.x).mul(p.x,wide,2))
 const distance=road.distance(cameraPosition)
 const by=varying(lamp.select(float(1),smoothstep(.35,1.3,cameraPosition.y).mul(smoothstep(1,7,distance))))
 const time=uniform(0).onFrameUpdate(()=>clock.value)
 return effect('Boat lanterns',{time,power:0,density:0},({power,density})=>{
  const q=quad(),r=q.dot(q)
  const glow=float(.05).div(r.add(.05)).sub(.048).max(0).mul(1.25)
  const ripple=q.y.mul(21).add(time.mul(2.1),site.w.mul(30)).sin().mul(.5).add(q.y.mul(47).sub(time.mul(3.3)).sin().mul(.3),.35)
  const streak=square(q.x).mul(-3.5).exp().mul(square(q.y).oneMinus(),ripple.clamp(),.42)
  const a=lamp.select(glow,streak).mul(by,power,square(density.mul(far,.62)).negate().exp())
  a.lessThan(.003).discard()
  return vec4(vec3(1,.56,.2).mul(a,1.9),1)
 },{},moving(clock,t=>{
  const s=site.xyz.distance(cameraPosition).mul(.0062).add(.34).mul(t.mul(9).add(site.w.mul(40)).sin().mul(.1).add(.92))
  const light=site.xyz.add(cameraWorldMatrix.mul(vec4(p.xy.mul(s,2),.4,0)).xyz)
  const reflected=mix(road,cameraPosition,float(1.8).div(distance.max(1)).min(.5))
  return local(lamp.select(light,reflected))
 }))
}

export function propeller(){
 return effect('Propeller',{k:0,day:1,spin:0},({k,day,spin})=>{
  const q=quad(),r=q.length(),blade=atan(q.y,q.x).sub(spin.mul(.12)).mul(2).cos().mul(.5).add(.5)
  const tip=smoothstep(.93,.95,r).mul(smoothstep(.985,1,r).oneMinus())
  const alpha=k.mul(smoothstep(.96,1,r).oneMinus(),smoothstep(.06,.2,r),square(blade).mul(.1).add(.1,tip.mul(.16)))
  return vec4(mix(vec3(.21,.12,.06),vec3(.75,.55,.26),tip).mul(day),alpha)
 },{side:DoubleSide,blending:NormalBlending})
}

export function burner(){
 const power=uniform(0)
 return effect('Burner',{power,time:0},({time})=>{
  const x=p.x.mul(2),y=p.y,w=y.add(.02).pow(.35).mul(.42,y.mul(.62).oneMinus())
  const k=mist(vec2(x.mul(3),y.mul(4).sub(time.mul(9)))).mul(.6).add(mist(vec2(x.mul(7),y.mul(9).sub(time.mul(17)))).mul(.4))
  const d=x.add(k.sub(.5).mul(.16,y)).abs().div(w.max(.01))
  const a=smoothstep(.2,1,d.add(k.sub(.42).mul(1.5,y))).oneMinus().mul(smoothstep(.45,1,y.add(k.sub(.5).mul(.6))).oneMinus())
  const c=mix(vec3(.25,.55,1.9),vec3(3.4,1.65,.42),smoothstep(.02,.24,y.add(d.oneMinus().mul(.1))))
   .add(vec3(1.6,1.3,.8).mul(smoothstep(0,.6,d).oneMinus(),y.oneMinus()))
  return vec4(c.mul(a,power,1.25),1)
 },{side:DoubleSide},moving(power,k=>{
  const e=origin.sub(cameraPosition),right=vec3(e.z,0,e.x.negate()).normalize()
  return local(origin.add(vec3(0,p.y.mul(k.mul(2.3).add(1.1)),0),right.mul(p.x,1.15)))
 }))
}
