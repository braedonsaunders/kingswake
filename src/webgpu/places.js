import {Vector2} from 'three/webgpu'
import {uniform,modelWorldMatrix,positionPrevious,positionGeometry,uv,vec2,vec3,attribute,normalGeometry,normalWorldGeometry,cameraPosition,positionWorld,atan,mix,smoothstep,varying,faceDirection} from 'three/tsl'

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
 const w=uv().x,f=t.mul(4.1).add(p.z,p.y.mul(.78)).sub(w.mul(6))
 const flap=f.sin().mul(.22).add(f.mul(2.13).add(p.y.mul(.2)).sin().mul(.085))
 return p.add(vec3(0,w.mul(.082,f.mul(1.31).sin()),w.mul(flap)))
}
export function washing(p,t){
 const hang=uv().y.mul(.9).clamp(0,1.1).pow2()
 const gust=p.xz.dot(vec2(.23,-.31)).sub(t.mul(.7)).sin().mul(.45).add(.55)
 const beat=p.dot(vec3(1.9,1.1,2.3)).sub(t.mul(2.6)).sin().add(p.dot(vec3(4.7,3,-5.1)).sub(t.mul(5.3)).sin().mul(.4))
 return p.add(vec3(.075,.018,-.045).mul(hang,gust,beat.mul(.7).add(.45)))
}
export function garden(clock){
 const hooks=wind('port green',clock,(p,t)=>{
  const tip=uv().y.mul(4).fract()
  const puff=p.xz.dot(vec2(.31,-.17)).sub(t.mul(.9)).sin().mul(.45).add(.55)
  const stir=p.dot(vec3(2.1,1.7,2.6)).sub(t.mul(2.9)).sin()
  return p.add(vec3(.05,stir.mul(.012),-.024).mul(tip,tip,puff,stir.mul(.6).add(.6)))
 })
 hooks.bump=({normal})=>normal.mul(faceDirection)
 return hooks
}

export function moss({colour}){
 const p=positionGeometry,c=colour.mul(attribute('color','vec3'))
 const l=c.dot(vec3(.3,.6,.1)),w=p.x.mul(1.3).add(p.z.mul(1.9).sin().mul(1.4)).sin().mul(.25)
  .add(.5,p.z.mul(2.3).add(p.y.mul(1.7),p.x.mul(3.1).sin()).sin().mul(.25))
 const green=smoothstep(.5,.95,normalGeometry.y.add(w.sub(.62).mul(.55)).sub(l.sub(.12).mul(1.1)))
 return mix(c,vec3(.082,.098,.026).mul(l.mul(2.6).add(.55)),green.mul(.9))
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
 const bump=({normal})=>normal.add(vec3(x,0,z).mul(mix(.05,.075,pond))).normalize()
 return {key:'spring',bump,
  colour:()=>mix(mix(vec3(.42,.52,.53),vec3(.93,.97,.96),foam),c.mul(foam.mul(.9).add(.42)),pond),
  cut:()=>{
   const eye=cameraPosition.sub(positionWorld).normalize()
   const rim=bump({normal:normalWorldGeometry}).dot(eye).abs().oneMinus().pow3()
   return mix(foam.mul(.62).add(.2),.9,pond).max(rim.mul(.85))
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
