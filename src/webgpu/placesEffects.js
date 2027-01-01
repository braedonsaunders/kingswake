import {MeshBasicNodeMaterial,AdditiveBlending,DoubleSide,NormalBlending,Color} from 'three/webgpu'
import {Fn,uniform,vec2,vec3,vec4,float,atan,mix,smoothstep,step,attribute,uv,varying,positionGeometry,positionPrevious,positionView,positionViewDirection,normalViewGeometry,materialEmissive,modelWorldMatrix,modelWorldMatrixInverse,cameraWorldMatrix,cameraPosition} from 'three/tsl'
import {frames} from './places.js'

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

const within=(w,x)=>smoothstep(0,w,x).oneMinus()

export function raceGate(){
 return effect('Gate',{power:0,t:0,tint:new Color(1,.78,.36)},({power,t,tint})=>{
  const q=uv(),side=quad().x.abs().pow(9),up=q.y.oneMinus().pow(2.6)
  const run=wave(q.y.mul(26).sub(t.mul(3.2))),mid=square(q.x.sub(.5).mul(9)).negate().exp()
  const a=up.mul(run.mul(.1).add(.16),side.mul(.65).add(.35)).add(mid.mul(up,.22,run),side.mul(q.y.oneMinus().pow(1.2),.35))
  return vec4(tint.mul(a,power),1)
 },{side:DoubleSide})
}

export function speed(){
 const d=positionView.z.negate(),fade=varying(smoothstep(3,9,d).mul(smoothstep(52,80,d).oneMinus()))
 return effect('Speed',{k:0,day:1},({k,day})=>{
  const a=square(uv().x.mul(3.1416).sin()).mul(quad().y.abs().oneMinus())
  return vec4(vec3(.8,.93,1).mul(a,k,fade,day.mul(.8).add(.2)),1)
 },{side:DoubleSide})
}

export function guides(time){
 return effect('Shot guides',{time},()=>{
  const c=attribute('hue','vec4'),q=attribute('path','vec3')
  const core=smoothstep(0,.55,q.y.abs().oneMinus())
  const beat=mix(1,smoothstep(.35,.95,wave(q.x.mul(38).sub(time.mul(9)))).mul(.58).add(.42),q.z)
  return vec4(c.rgb.mul(core,beat,c.a),1)
 },{side:DoubleSide})
}

// Hue alpha distinguishes a splash, a target, an unreachable shot and a blast.
export function fallOfShot(time){
 const at=attribute('at','vec4')
 return effect('Fall of shot',{time},()=>{
  const h=attribute('hue','vec4'),q=p.xz,r=q.length(),a=atan(q.y,q.x)
  const ring=(x,w)=>smoothstep(w,r.fwidth().mul(1.6).add(w),r.sub(x).abs()).oneMinus()
  const splash=ring(.8,.07).add(smoothstep(.12,.2,r).oneMinus().mul(.9),within(.8,r).mul(.22))
  const target=ring(.93,.022).mul(step(.36,a.add(time.mul(.7)).div(1.5708).fract())).add(smoothstep(.4,.93,r).mul(.07))
  const cross=smoothstep(.05,.1,q.x.abs().sub(q.y.abs()).abs()).oneMinus().mul(step(r,.72),step(.16,r))
  const blast=ring(.96,.014).add(smoothstep(.2,.96,r).mul(.1))
  const k=h.a.lessThan(.5).select(splash,h.a.lessThan(1.5).select(target,h.a.lessThan(2.5).select(cross,blast)))
  r.greaterThan(1).discard()
  return vec4(h.rgb.mul(k),1)
 },{side:DoubleSide,depthTest:false},()=>at.xyz.add(vec3(p.x,0,p.z).mul(at.w)))
}

export function hotGlass(){
 return {key:'hot glass',glow:()=>{
  const rim=normalViewGeometry.normalize().dot(positionViewDirection).abs().oneMinus().max(0).pow(1.6)
  return materialEmissive.mul(mix(vec3(.5,.42,.4),vec3(2.1,2.9,3.6),rim))
 }}
}
