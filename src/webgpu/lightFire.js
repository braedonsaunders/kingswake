import {stillAir} from './stillAir.js'
import * as T from 'three/webgpu'
import {Fn,If,Loop,float,vec2,vec3,vec4,mix,smoothstep,max,min,step,uniform,texture,attribute,varyingProperty,
 positionWorld,modelViewMatrix,modelWorldMatrix,modelWorldMatrixInverse,cameraPosition,cameraViewMatrix,cameraWorldMatrix,
 positionGeometry,positionPrevious} from 'three/tsl'
import {deep,noise,day,wetness,sunDir,lightData} from './lightField.js'
import {smokeLight,smokeLamps} from './smokeLight.js'
import {lampBurns} from '../lamplit.js'

// The depth image swaps every frame. Look up the new one at draw time,
// including for fires made before the lake started keeping a history.
let sight
const empty=new T.DepthTexture(1,1)
const depth=texture(empty).onRenderUpdate(()=>sight?.echoDepth.value||empty)
const from=uniform(new T.Matrix4()).onRenderUpdate(()=>sight?.echoFrom.value)
const clip=uniform(new T.Vector2(.1,1)).onRenderUpdate(()=>sight?.echoClip.value)
const ready=uniform(0).onRenderUpdate(()=>sight?.echoReady.value||0)
const eyeNow=uniform(new T.Vector3(1e9,0,0))
export function lampSight(u,eye){sight=u;eyeNow.value=eye}

// A wall in front of a lamp hides the whole halo. A wall beside it
// never cuts across it. History is in eye space with row zero at the top.
function seenFrom(p){
 const a=from.mul(vec4(p.sub(cameraPosition),1)),visible=float(1).toVar()
 If(ready.greaterThanEqual(.5).and(cameraPosition.distance(eyeNow).lessThanEqual(.02)).and(a.w.greaterThanEqual(.3)),()=>{
  const at=a.xy.div(a.w).mul(.5).add(.5),n=float(0).toVar()
  Loop(8,({i})=>{
   const k=float(i).mul(2.4),s=float(i).add(.5).div(8).sqrt().mul(.085).div(a.w)
   const uv=at.add(vec2(k.cos().mul(.6),k.sin()).mul(s)),edge=min(uv,uv.oneMinus())
   const z=depth.sample(vec2(uv.x,uv.y.oneMinus())).level(0).r
   const d=z.lessThan(.02).select(1e5,clip.x.mul(clip.y).div(clip.y.sub(z.mul(clip.y.sub(clip.x)))))
   n.addAssign(min(edge.x,edge.y).lessThan(.002).select(1,step(a.w.mul(.996).sub(.42),d)))
  })
  visible.assign(smoothstep(0,.8,n.div(8)))
 })
 return visible
}
const breeze=uniform(new T.Vector4(1,0,1,0)).onRenderUpdate((frame,node)=>{
 const wind=sight?.airflow?.value
 if(!wind)return node.value
 return node.value.set(stillAir.value?0:wind.x,stillAir.value?0:wind.y,wind.z,sight.visibility.value+.012*(sight.inside?.value||0))
})
const times=uniform(new T.Vector2()).onFrameUpdate((frame,node)=>{
 const t=lightData[15],v=node.value
 return v.set(t,v.x||t)
})

const site=attribute('site','vec4'),habit=attribute('habit','vec4'),quad=positionGeometry.xy
function rise(t,range,look,dye){
 const {x:kind,y:seed,z:u}=habit,now=!!look
 const p=site.xyz.toVar(),w=site.w.toVar(),h=habit.w.toVar(),fade=float(1).toVar(),a=float(0).toVar()
 if(now)dye.assign(vec3(1))
 If(kind.greaterThan(1.5).and(kind.lessThan(2.5)),()=>{
  a.assign(t.mul(seed.mul(.3).add(.42)).add(u).fract())
  const turn=u.mul(7).add(seed).mul(6.283).add(a.mul(3))
  const radius=w.mul(a.mul(.9).add(.35))
  p.addAssign(vec3(turn.cos().mul(radius),a.mul(h,u.mul(5.3).add(seed).fract().mul(.7).add(.6)),turn.sin().mul(radius)))
  p.x.addAssign(t.mul(5).add(u.mul(19)).sin().mul(.09,a))
  fade.assign(a.oneMinus().pow2())
 }).ElseIf(kind.greaterThan(2.5).and(kind.lessThan(3.5)),()=>{
  // The wind is in lake coordinates, even on a rolling or rotated roof.
  a.assign(u)
  const age=a.mul(7),gust=t.sub(age).toVar(),bend=a.pow2().mul(6.7,breeze.z).add(a.mul(.58))
  const sway=gust.mul(1.7).sin().mul(.46).add(gust.mul(3.1).cos().mul(.19))
  const drift=breeze.xy.mul(bend).add(vec2(breeze.y,breeze.x.negate()).mul(sway,a,1.28))
  const lift=a.mul(w.mul(1.74).add(6))
  p.addAssign(modelWorldMatrixInverse.mul(vec4(drift.x,lift,drift.y,0)).xyz)
  w.assign(w.mul(a.mul(1.35).add(1.14)).add(a.mul(3.85),a.pow2().mul(1.5)))
  if(now){
   const dist=modelWorldMatrix.mul(vec4(p,1)).xyz.sub(cameraPosition).length()
   const clear=dist.mul(breeze.w).pow2().negate().exp()
   // Soot stays suspended longer above a mill stack or a forge.
   const stack=smoothstep(.56,1,site.w)
   fade.assign(clear.mul(smoothstep(1.2,6.5,dist.sub(w.mul(.4))),smoothstep(.1,1,a).oneMinus(),1.08).div(a.mul(stack.negate().add(2.35)).add(1)))
  }
  // Cold vapour sinks down the cloak. Negative heat uses the
  // same smoke sheet and eddies as a chimney, in reverse.
  If(habit.w.lessThan(0),()=>{
   p.assign(site.xyz.add(vec3(sway.mul(.089,a),site.y.mul(a).negate(),a.mul(.18))))
   w.assign(site.w.add(a.mul(.7)))
   if(now)fade.assign(a.mul(4).mul(a.oneMinus()).mul(.32))
  })
 })
 If(kind.lessThan(-.5),()=>{
  const low=day.pow2().mul(wetness.mul(.7).oneMinus())
  h.mulAssign(low.mul(.62).oneMinus())
  w.mulAssign(low.mul(.2).oneMinus())
 })
 const mv=modelViewMatrix.mul(vec4(p,1)).xyz,away=mv.z.negate(),q=quad.toVar(),offset=vec3(0).toVar()
 If(kind.lessThan(1.5),()=>{
  const up=cameraViewMatrix.mul(vec4(0,1,0,0)).xyz,see=mv.negate().normalize(),side=up.cross(see).normalize()
  const lean=mix(up,see.cross(side),.35).normalize().toVar()
  // A burning drop carries its plume in the slipstream. On a fixed
  // hearth the third component of a flame's habit is always zero.
  If(u.abs().greaterThan(.001),()=>{lean.addAssign(side.mul(u))})
  const beat=kind.lessThan(.5).select(t.mul(7.1).sin().mul(.09).add(1,t.mul(11.7).sin().mul(.06)),t.mul(5.3).sin().mul(.05).add(1))
  offset.assign(side.mul(q.x,w).add(lean.mul(q.y.add(.5),h,beat)))
  if(now)fade.mulAssign(smoothstep(range.x,range.y,away).oneMinus())
 }).Else(()=>{
  If(kind.lessThan(2.5),()=>{
   w.assign(max(u.mul(11).fract().mul(.013).add(.011),away.mul(range.z)))
   if(now)fade.mulAssign(smoothstep(range.w,range.w.mul(2).min(900),away).oneMinus())
  }).ElseIf(kind.lessThan(3.5),()=>{
   const r=seed.mul(6.28).add(a.mul(4),t.mul(.36))
   q.assign(vec2(r.cos().mul(quad.x).sub(r.sin().mul(quad.y)),r.sin().mul(quad.x).add(r.cos().mul(quad.y))))
   if(now){
    // The bright edge follows the sun or moon as the smoke curls.
    const sun=cameraViewMatrix.mul(vec4(sunDir,0)).xy
    const through=modelWorldMatrix.mul(vec4(p,1)).xyz.sub(cameraPosition).normalize().dot(sunDir).max(0).pow(4)
    const stack=smoothstep(.56,1,site.w)
    const soot=smoothstep(0,.68,a).mul(.58).add(.22).mul(stack.mul(.62).oneMinus())
    dye.assign(smokeLight(q.dot(sun).add(.5),through).mul(soot).add(vec3(.52,.16,.036).mul(habit.w,a.mul(-18).exp())))
    If(habit.w.lessThan(0),()=>{dye.assign(vec3(.39,.66,.81))})
   }
  }).Else(()=>{w.mulAssign(t.mul(8.3).sin().mul(.035).add(.97,t.mul(13.1).sin().mul(.03)))})
  offset.assign(vec3(q.mul(w),0))
  If(kind.greaterThan(3.5),()=>{
   if(now)fade.mulAssign(seenFrom(modelWorldMatrix.mul(vec4(p,1)).xyz).mul(smoothstep(w.mul(.35),w.mul(1.5).add(.8),away)))
   offset.subAssign(mv.add(offset).mul(min(w.mul(.45),away.mul(.4)).div(away.max(.01))))
  })
  if(now)fade.mulAssign(smoothstep(range.x.greaterThan(150).select(3000,116),range.x.greaterThan(150).select(7000,395),away).oneMinus())
 })
 if(now){
  If(kind.greaterThan(.5).and(kind.lessThan(1.5)).or(kind.greaterThan(3.5).and(site.w.lessThan(3.2))),()=>{
   fade.mulAssign(lampBurns(modelWorldMatrix.mul(vec4(site.xyz,1)).xyz))
  })
  look.assign(vec4(kind,seed,fade,t))
 }
 return p.add(modelWorldMatrixInverse.mul(cameraWorldMatrix.mul(vec4(offset,0))).xyz)
}

function fireColour(sheet,look,dye,power){
 const {x:kind,y:seed,z:fade,w:t}=look
 const x=quad.x.mul(2),y=quad.y.add(.5),radial=quad.mul(2),d=radial.dot(radial)
 const c=vec4(0).toVar()
 If(kind.lessThan(.5),()=>{
  // Tear the pictures apart as they rise, and never show one for long.
  const a=noise.sample(vec2(x.mul(.05).add(seed),y.mul(.09).sub(t.mul(.155)))).g.sub(.5)
  const b=noise.sample(vec2(x.mul(.09).sub(seed),y.mul(.16).sub(t.mul(.27)))).g.sub(.5)
  const s=x.add(a.mul(1.5).add(b.mul(.7)).mul(smoothstep(0,.8,y)))
  const u=seed.mul(7).fract().greaterThan(.5).select(s.negate(),s).clamp(-1,1)
  const v=y.mul(a.mul(.5).add(b.mul(.55),1)).clamp(.004,.99)
  const tongue=i=>sheet.sample(vec2(u.mul(.47).add(i+.5).div(4),v)).rgb
  const wave=vec3(2.3,2.9,3.4).mul(t).add(vec3(0,2.1,4.2)).cos().mul(.5).add(.5).pow2()
  const k=wave.div(wave.dot(vec3(1)).add(.02))
  const f=tongue(0).mul(k.x).add(tongue(1).mul(k.y),tongue(2).mul(k.z))
   .mul(smoothstep(.82,1,x.abs()).oneMinus(),smoothstep(.86,1,y).oneMinus())
  const heat=max(f.r,f.g)
  const drop=habit.z.abs().greaterThan(.001)
  const ember=drop.select(vec3(.81,.38,.095),vec3(1))
  c.assign(vec4(f.mul(heat.pow2().mul(2.9).add(.8),ember),heat.mul(.6)))
 }).ElseIf(kind.lessThan(1.5),()=>{
  const bend=t.mul(2.7).add(t.mul(4.1).sin()).sin().mul(.32,y,y)
  const body=y.max(0).sqrt().mul(.62,y.oneMinus().max(0).pow(.72),1.5)
  const r=x.add(bend).abs().div(body.max(.001)),f=smoothstep(.35,1,r).oneMinus().mul(step(0,y))
  const hue=mix(vec3(.18,.3,1),vec3(1,.63,.21),smoothstep(.04,.28,y))
  const hot=mix(hue,vec3(1,.36,.06),smoothstep(.55,1,y))
  c.assign(vec4(hot.mul(f,smoothstep(.1,.8,r).oneMinus().mul(5,smoothstep(.12,.4,y)).add(3)),f.mul(.5)))
 }).ElseIf(kind.lessThan(2.5),()=>{
  c.assign(vec4(vec3(1,.4,.07).mul(d.oneMinus().max(0),9),0))
 }).ElseIf(kind.lessThan(3.5),()=>{
  // Advect detail up the column. Adjacent sections share the same
  // eddies, so there is no puff to respawn or hard silhouette to see.
  const age=habit.z
  const flow=vec2(seed.add(t.mul(.008)),age.mul(.7).sub(t.mul(.1)))
  const curl=noise.sample(flow.add(radial.mul(.18))).level(0).rg
  const q=radial.add(curl.sub(.5).mul(.56))
  const fine=noise.sample(flow.mul(1.9).add(q.mul(.32))).level(0).g
  const density=age.mul(1.4).add(.64).mul(fine.sub(.5)).add(curl.r).clamp()
  const f=q.dot(q).mul(-3.05).exp().mul(smoothstep(.28,1,d).oneMinus(),density,.84)
  c.assign(vec4(dye.add(smokeLamps(positionWorld).mul(.45)).mul(f),f))
 }).Else(()=>{
  c.assign(vec4(vec3(1,.32,.034).mul(float(.055).div(d.add(.055)).sub(.052).max(0),mix(day.mul(-.56).add(.69),.3,deep)),0))
 })
 c.mulAssign(fade.mul(power))
 max(c.r,c.a).lessThan(.002).discard()
 return c
}

export function fire(sheet,great=false){
 const m=new T.NodeMaterial(),power=uniform(great?0:1)
 m.name=great?'Great fire':'Fire and smoke'
 m.uniforms={power}
 m.transparent=true;m.depthWrite=m.fog=false;m.side=T.DoubleSide
 m.blending=T.CustomBlending;m.blendEquation=T.AddEquation;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcAlphaFactor
 const range=uniform(great?new T.Vector4(5000,9000,.0007,500):new T.Vector4(150,300,.0011,30))
 const look=varyingProperty('vec4'),dye=varyingProperty('vec3')
 m.positionNode=Fn(({renderer})=>{
  const t=times.add(habit.y.mul(17.3))
  if(renderer.getMRT()?.has('velocity'))positionPrevious.assign(rise(t.y,range))
  return rise(t.x,range,look,dye)
 })()
 m.outputNode=Fn(()=>fireColour(texture(sheet),look,dye,power))()
 return m
}
