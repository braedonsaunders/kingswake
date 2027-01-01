import {Vector2} from 'three/webgpu'
import {uniform,modelWorldMatrix,positionPrevious,positionGeometry,uv,vec2,vec3,attribute,normalGeometry,normalWorldGeometry,cameraPosition,positionWorld,atan,mix,smoothstep,varying,faceDirection} from 'three/tsl'
import {frost} from './lightPlain.js'
import {noise,zenith,horizon,day} from './lightField.js'
import {anchored} from './land.js'

// The game writes some clocks more than once per frame. Remember the last
// value actually drawn and bend the same point at both times, before instancing.
export function frames(clock){
 let last
 const pair=new Vector2()
 return uniform(pair).onFrameUpdate(()=>{
  const now=clock.value
  pair.set(now,last??now)
  last=now
  return pair
 })
}
export function wind(key,clock,bend){
 const t=frames(clock)
 return {key,place:({position,normal})=>{
  positionPrevious.assign(bend(positionGeometry,t.y))
  return bend(position,t.x,normal)
 }}
}

export function flag(p,t){
 // Hanging standards store the drop below the crossbar in the second
 // coordinate. Other flags are attached along their left edge.
 const hanging=uv().y.lessThan(0),u=uv().x.clamp()
 const w=hanging.select(uv().y.negate().sub(1).clamp().pow2(),u)
 const gust=p.xz.dot(vec2(.24,-.28)).sub(t.mul(.83)).sin().mul(.34).add(.66)
 const f=t.mul(3.6).add(p.z,p.y.mul(.87)).sub(u.mul(5.8))
 const wave=f.sin().mul(.19).add(f.mul(2.17).add(p.y.mul(.31)).sin().mul(.061))
 const free=w.mul(gust),billow=hanging.select(wave.mul(.58).add(.145),wave)
 return p.add(vec3(hanging.select(.048,0).mul(f.cos()),f.mul(1.31).sin().mul(.076),billow).mul(free))
}
// Fade individual threads before they get smaller than a pixel.
export function homespun({colour}){
 const thread=uv().mul(vec2(485,617)).sin()
 const near=smoothstep(1.3,4.7,cameraPosition.sub(positionWorld).length()).oneMinus()
 return colour.mul(thread.x.add(thread.y).mul(.044,near).add(1))
}
export function washing(p,t){
 const hang=uv().y.mul(.9).clamp(0,1.1).pow2()
 const gust=p.xz.dot(vec2(.23,-.31)).sub(t.mul(.7)).sin().mul(.45).add(.55)
 const beat=p.dot(vec3(1.9,1.1,2.3)).sub(t.mul(2.6)).sin().add(p.dot(vec3(4.7,3,-5.1)).sub(t.mul(5.3)).sin().mul(.4))
 return p.add(vec3(.075,.018,-.045).mul(hang,gust,beat.mul(.7).add(.45)))
}
// A petal is lit alike from both sides, a fir bough by the side one sees.
// Both use the same cutout. The bough has a fixed stem and keeps its
// outward normals, so both the flutter and the normal flip are zero.
export function garden(clock,petal=1){
 const soft=uniform(petal)
 const hooks=wind('port green',clock,(p,t)=>{
  const tip=uv().y.mul(4).fract()
  const puff=p.xz.dot(vec2(.31,-.17)).sub(t.mul(.9)).sin().mul(.45).add(.55)
  const stir=p.dot(vec3(2.1,1.7,2.6)).sub(t.mul(2.9)).sin()
  return p.add(vec3(.05,stir.mul(.012),-.024).mul(soft.mul(.62).add(.38),tip,tip,puff,stir.mul(.6).add(.6)))
 })
 // The third tree on the bottom row of the spray atlas is the elm.
 // Autumn takes the green first, then most leaves fall.
 const elm=uv().y.greaterThan(.75).and(uv().x.greaterThan(.5)).and(uv().x.lessThan(.75)).select(soft.oneMinus(),0)
 hooks.colour=({colour})=>colour.mul(mix(vec3(1),vec3(1.51,.74,.28),elm.mul(frost.x)))
 hooks.cut=({alpha})=>alpha.mul(elm.mul(frost.y,.56).oneMinus())
 hooks.bump=({normal})=>normal.mul(mix(1,faceDirection,soft))
 return hooks
}

export function moss({colour,position:p=positionGeometry,tone=attribute('color','vec3'),up=normalGeometry.y}){
 const c=colour.mul(tone)
 const l=c.dot(vec3(.3,.6,.1)),w=p.x.mul(1.3).add(p.z.mul(1.9).sin().mul(1.4)).sin().mul(.25)
  .add(.5,p.z.mul(2.3).add(p.y.mul(1.7),p.x.mul(3.1).sin()).sin().mul(.25))
 const green=smoothstep(.5,.95,up.add(w.sub(.62).mul(.55)).sub(l.sub(.12).mul(1.1)))
 return mix(c,vec3(.082,.098,.026).mul(l.mul(2.6).add(.55)),green.mul(.9))
}

// Moss follows the damp side of the wood. The bark shows through
// between colonies, especially high on a stem and on the sunny face.
export function barkMoss({colour,at,normal,ground=anchored(at)},height){
 const {uv}=ground
 const q=uv(.29,at.y.mul(vec2(.61,-.44)))
 const stain=noise.sample(q)
 const wet=normal.z.negate().mul(.27).add(normal.y.mul(.21),stain.r,stain.g.mul(.48))
 const cover=smoothstep(.86,1.13,wet).mul(height?smoothstep(.18,2.26,height).oneMinus():1)
 const green=vec3(.94,1.14,.36).mul(colour.dot(vec3(.36,.51,.13)),stain.g.mul(.86).add(.59))
 return mix(colour,green,cover.mul(.8))
}

// The fur of a cat rolled up by the stove.
export function asleep({colour,position:p=varying(positionGeometry)}){
 const x=p.x.abs(),y=p.y,z=p.z
 const h=y.mul(614).add(x.mul(430),z.mul(300),p.x.mul(302).add(y.mul(527)).sin().mul(2)).sin()
 const f=y.mul(773).add(x.mul(623),z.mul(211),z.mul(808).sin()).sin()
 return colour.mul(h.mul(.088).add(.9,f.mul(.094)))
}

// A pool and the falling threads of the fountain share one material.
export function fountain(clock){
 const p=positionGeometry,t=uniform(0).onFrameUpdate(()=>clock.value)
 const pond=smoothstep(.6,.85,varying(normalGeometry.y.abs()))
 const turn=atan(p.x,p.z).mul(37)
 const thread=turn.add(p.y.mul(5).add(t.mul(7)).sin().mul(2)).sin().mul(.5).add(.5)
 const bead=p.y.mul(31).add(t.mul(27),turn.sin().mul(3)).sin().mul(.5).add(.5)
 const c=attribute('color','vec3')
 const foam=mix(thread.mul(.5,bead).add(.16,bead.pow3().mul(.34)),smoothstep(.55,1,c.dot(vec3(.333))),pond)
 const q=p.xz.mul(7),u=t.mul(2.1)
 const x=q.x.mul(1.7).add(u.mul(1.3),q.y.mul(1.1).sub(u).sin()).cos().add(q.x.mul(3.1).sub(q.y.mul(2.3)).add(u.mul(2)).cos().mul(.6))
 const z=q.y.mul(1.9).sub(u.mul(1.1)).add(q.x.mul(1.3).add(u.mul(.8)).sin()).cos().add(q.y.mul(3.3).add(q.x.mul(1.7)).sub(u.mul(1.7)).cos().mul(.6))
 // The wash water brings the roof down to the depth of the bowl.
 // Its square of sky follows the eye even from the low washing step.
 const still=c.r.lessThan(.008).and(c.g.lessThan(.02))
 const bump=({normal})=>normal.add(vec3(x,0,z).mul(still.select(.001,mix(.05,.075,pond)))).normalize()
 return {key:'spring',bump,
  output:({colour})=>{
   // The opening admits the current sky even after the lamps come on.
   const reflected=mix(zenith,horizon,.24).mul(.68).add(vec3(.035,.061,.105).mul(day.oneMinus()))
   return still.select(colour.add(reflected),colour)
  },
  colour:()=>mix(mix(vec3(.42,.52,.53),vec3(.93,.97,.96),foam),c.mul(foam.mul(.9).add(.42)),pond),
  cut:()=>{
   const eye=cameraPosition.sub(positionWorld).normalize()
   const rim=bump({normal:normalWorldGeometry}).dot(eye).abs().oneMinus().pow3()
   // A single drip from the west rafter. The front moves outwards,
   // thinning as it crosses the reflected eaves.
   const age=t.div(6).fract().mul(6)
   const from=p.xz.sub(vec2(-1.16,.38)),r=from.length()
   const front=r.sub(age.mul(1.54))
   const ripple=front.mul(24).sin().mul(smoothstep(.06,-.12,front),smoothstep(-.92,-.26,front),smoothstep(3,.12,age))
   const skew=vec2(x,z).mul(.019).add(from.mul(ripple.mul(.34).div(r.max(.12))))
   const view=p.xz.add(skew).sub(eye.xz.mul(.37).div(eye.y.max(.19))).abs()
   const sky=smoothstep(1.13,.98,view.x.max(view.y))
   return still.select(sky.mul(.61).add(.027,ripple.abs().mul(.28)),mix(foam.mul(.62).add(.2),.9,pond).max(rim.mul(.85)))
  }
 }
}

export function standard(p,t,normal){
 const slack=uv().y.oneMinus(),yaw=modelWorldMatrix[3].x
 const a=t.mul(2.6).add(p.x.mul(3.1),p.y.mul(1.7),yaw),b=t.mul(4.7).add(p.x.mul(6.3)).sub(p.y.mul(2.6))
 const seam=p.x.mul(15)
 if(normal){
  const dx=a.cos().mul(-.13*3.1).sub(b.cos().mul(.05*6.3)).mul(slack).sub(seam.cos().mul(.42*.16))
  const dy=a.cos().mul(-.13*1.7).add(b.cos().mul(.05*2.6)).mul(slack)
  normal.assign(vec3(dx,dy,1).normalize())
 }
 const z=slack.mul(a.sin().mul(.13).add(b.sin().mul(.05))).add(seam.sin().mul(.0045))
 return p.add(vec3(slack.mul(.04,t.mul(1.9).add(p.y.mul(2.2),yaw).sin()),0,z))
}

export function pennant(p,t){
 const w=p.x,k=attribute('phase','float')
 const ripple=(speed,rate)=>t.mul(speed).sub(w.mul(rate)).add(k).sin()
 const z=w.mul(ripple(7.4,6.5).mul(.2).add(ripple(13.1,11).mul(.07)))
 return p.add(vec3(0,w.mul(w.mul(-.13).add(ripple(5.3,4).mul(.05))),z))
}
