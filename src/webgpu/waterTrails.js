import * as T from 'three/webgpu'
import {uniform,uniformArray,instanceIndex,attribute,varying,vec4,Fn,fract,vec2,dot,floor,sub,mul,mix,exp,abs,max,smoothstep,select,pow,clamp,add,div,sin,min,sqrt,If,dFdx,dFdy,length} from 'three/tsl'
import {painted} from './water.js'

export function wakeMaterial(){
 const m=painted('Wakes from above',{depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
 const frame=uniformArray([new T.Vector4(),new T.Vector4()]),grain=uniform(new T.Vector2())
 m.uniforms={frame,grain}
 const a=attribute('track','vec4'),b=attribute('b','vec4'),c=attribute('c','vec4')
 const k=varying(vec4(a.zw,b.xy)),q=varying(vec4(b.zw,c.xy)),w=varying(c.z),slam=varying(c.w),at=varying(a.xy)
 const window=frame.element(instanceIndex),uv=a.xy.sub(window.xy).mul(window.z)
 const row=varying(uv.y),texel=varying(window.w)
 m.vertexNode=vec4(uv.x.mul(2),uv.y.negate().add(.5).sub(instanceIndex.toFloat()),0,1)
 const scatter=Fn(([in_])=>{
  const p=fract(in_.mul(vec2(.1031,.1130))).toVar()
  p.addAssign(dot(p,p.yx.add(33.33)))
  return fract(p.x.add(p.y).mul(p.x))
 })
 const noise=Fn(([p])=>{
  const i=floor(p).toVar(),f=fract(p).toVar()
  f.assign(f.mul(f).mul(sub(3,mul(2,f))))
  return mix(mix(scatter(i),scatter(i.add(vec2(1,0))),f.x),mix(scatter(i.add(vec2(0,1))),scatter(i.add(1)),f.x),f.y)
 })
 const bell=Fn(([x])=>{
  return exp(x.negate().mul(x))
 })
 const paint=Fn(()=>{
  abs(row).greaterThan(.5).discard()
  const x=abs(k.x).toVar(),d=k.y.toVar(),age=k.z.toVar(),drive=k.w.toVar(),v=max(q.x,.3).toVar(),hb=q.y.toVar(),L=q.z.toVar(),wheels=q.w.toVar(),life=w.toVar()
  const end=sub(1,smoothstep(.5,1,age.div(life))).toVar(),reach=L.mul(4.5).add(10).toVar()
  // Her own shape, bow to stern.
  const side=hb.mul(select(d.lessThan(L),pow(smoothstep(-.04,.52,d.div(L)),.7).mul(sub(1,mul(.26,smoothstep(.62,1,d.div(L))))),.74)).toVar()
  // The two arms open at the angle all wakes do, whatever makes them.
  const open=side.mul(.92).add(mul(.354,max(0,d.sub(mul(.06,L))))).toVar(),wave=clamp(mul(.427,v).mul(v),.45,26).toVar(),thick=add(.16,mul(.067,wave)).add(mul(.038,open)).toVar()
  const off=x.sub(open).div(thick).toVar(),arm=select(off.greaterThan(0),bell(off),bell(off.mul(.42))).toVar(),fade=sub(1,smoothstep(.25,1,d.div(reach))).mul(smoothstep(-.02,.1,d.div(L))).toVar()
  const turn=div(6.2832,wave).toVar()
  const ripple=noise(at.add(grain).mul(.48)).mul(2.8).toVar()
  const feather=sin(turn.mul(x.mul(.578).sub(d.mul(.816))).add(ripple)).toVar(),follow=sin(turn.mul(.667).mul(d.sub(mul(.3,x).mul(x).div(max(d,4)))).sub(.6).add(ripple)).toVar()
  const lift=min(mul(1.5,pow(hb,.7)).mul(pow(drive,1.25)),div(.42,turn)).toVar()
  const seen=smoothstep(2.2,4.6,wave.div(texel)).toVar()
  const h=lift.mul(fade,seen).mul(arm.mul(feather).add(mul(.42,follow).mul(sub(1,smoothstep(.45,1,x.div(max(open,.1))))).mul(smoothstep(L.mul(.7),L.mul(1.3),d)))).toVar()
  // What she stirs up lies in patches, and stays where it was stirred.
  const p=at.add(grain).toVar()
  const lump=noise(p.mul(.55)).mul(.55).add(noise(p.mul(1.7).add(3.1)).mul(.45)).toVar(),fine=noise(p.mul(4.3)).toVar()
  const foamy=smoothstep(.1,.38,drive).toVar(),since=age
  const wide=hb.mul(.62).add(mul(.32,sqrt(since)).mul(add(.5,mul(.3,hb)))).add(mul(.05,since)).toVar(),behind=smoothstep(L.mul(.9),L.mul(1.03),d).toVar()
  const churn=behind.mul(sub(1,smoothstep(wide.mul(.62),wide.mul(1.12),x.add(mul(.5,lump.sub(.5)).mul(wide))))).toVar()
  churn.mulAssign(add(.6,mul(.6,bell(x.sub(wide.mul(.72)).div(wide.mul(.34))))).mul(exp(since.negate().div(add(2.6,mul(1.8,hb))))).mul(add(.2,mul(1.5,lump).mul(lump)).add(mul(.45,fine).mul(lump))))
  const curl=arm.mul(smoothstep(-.55,.95,feather)).mul(exp(max(0,d.sub(mul(.1,L))).negate().div(L.mul(.95)))).mul(smoothstep(-.02,.05,d.div(L))).mul(add(.2,mul(1.1,fine).mul(lump)).add(mul(.35,fine))).toVar()
  const skirt=sub(1,smoothstep(0,add(.2,mul(.13,hb)),abs(x.sub(side)))).mul(smoothstep(0,.08,d.div(L))).mul(sub(1,smoothstep(L.mul(.96),L.mul(1.05),d))).mul(add(.4,mul(.6,fine))).toVar()
  const fore=smoothstep(.01,.1,d.div(L)).mul(smoothstep(.17,.45,d.div(L)).oneMinus())
  const bow=bell(x.sub(side).sub(.18).div(hb.mul(.17).add(.32))).mul(fore,drive.mul(1.7).add(slam.mul(1.35)))
  const V=bell(off.mul(1.35)).mul(fade,foamy,lump.mul(.6).add(.37))
  h.addAssign(bow.mul(.27).add(V.mul(.17)))
  const froth=foamy.mul(churn.mul(1.3).add(curl.mul(.72))).add(V,bow,skirt.mul(foamy.mul(.67).add(.23))).toVar()
  If(wheels.greaterThan(.5),()=>{
   const after=max(0,d.sub(L.mul(.5))).toVar(),t=after.div(v).toVar(),road=bell(x.sub(hb.mul(.86)).sub(mul(.12,t)).div(add(1,mul(.16,t)))).mul(smoothstep(0,3,after)).toVar()
   froth.addAssign(drive.mul(2.2,road).mul(exp(t.negate().div(10))).mul(add(.12,mul(1.5,lump).mul(lump)).add(mul(.5,fine).mul(lump))))
   h.addAssign(mul(.09,drive).mul(road).mul(sin(after.mul(1.35))).mul(exp(t.negate().div(5))).mul(seen))
  })
  // Two waves that meet do not make a wall.
  // Feather the stern shadow. A hard end to the last strip used to
  // print a rectangle even under a stationary paddle boat.
  const shade=sub(1,smoothstep(.78,1,d.div(L))).mul(sub(1,smoothstep(side.mul(.55),side.add(.95),x))).mul(smoothstep(0,.16,d.div(L))).toVar()
  // A wake should only tilt a facet by a few degrees. In a turn the
  // strip folds over itself and screen derivatives can grow unbounded.
  const slope=vec2(dFdx(h.mul(end)),dFdy(h.mul(end))).div(texel).toVar()
  slope.mulAssign(mul(.29,add(.42,mul(.82,lump))).div(add(1,length(slope).mul(2))))
  return vec4(min(froth.mul(end),1.4),slope,shade)
 })
 m.outputNode=paint()
 return m
}
