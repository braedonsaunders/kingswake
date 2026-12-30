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
 const halfWidth=varying(attribute('halfWidth','float'))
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
  // The neighbouring pixels used for the slope can lie just ahead
  // of the first row. Their extrapolated age must also have a square root.
  const x=abs(k.x).toVar(),d=k.y.toVar(),age=max(k.z,0).toVar(),drive=max(k.w,0).toVar(),v=max(q.x,.3).toVar(),hb=q.y.toVar(),L=q.z.toVar(),wheels=q.w.toVar(),life=w.toVar()
  const end=sub(1,smoothstep(.5,1,age.div(life))).toVar(),reach=L.mul(4.5).add(10).toVar()
  // Her own shape, bow to stern.
  const ship=smoothstep(4.55,9,L).toVar(),along=d.div(L).toVar()
  const fallback=hb.mul(pow(smoothstep(-.04,.52,along),.7).mul(sub(1,mul(.26,smoothstep(.62,1,along)))))
  const side=select(halfWidth.greaterThan(0),halfWidth,fallback).toVar()
  // The two arms open at the angle all wakes do, whatever makes them.
  const open=side.mul(.92).add(mul(.354,max(0,d.sub(mul(.06,L))))).toVar(),wave=clamp(mul(.427,v).mul(v),.45,26).toVar(),thick=add(.16,mul(.067,wave)).add(mul(.038,open)).toVar()
  const eddy=noise(at.add(grain).mul(.22)).sub(.5).toVar()
  const off=x.sub(open).div(thick).add(eddy.mul(.93)).toVar(),arm=select(off.greaterThan(0),bell(off),bell(off.mul(.42))).toVar(),fade=sub(1,smoothstep(.25,1,d.div(reach))).mul(smoothstep(-.02,.1,d.div(L))).toVar()
  const turn=div(6.2832,wave).toVar()
  const ripple=noise(at.add(grain).mul(.48)).mul(2.8).toVar()
  const feather=sin(turn.mul(x.mul(.578).sub(d.mul(.816))).add(ripple)).toVar(),follow=sin(turn.mul(.667).mul(d.sub(mul(.3,x).mul(x).div(max(d,4)))).sub(.6).add(ripple)).toVar()
  const lift=min(mul(1.5,pow(hb,.7)).mul(pow(drive,1.25)),div(.42,turn)).toVar()
  const seen=smoothstep(2.2,4.6,wave.div(texel)).toVar()
  const h=lift.mul(fade,seen).mul(arm.mul(feather).add(mul(.42,follow).mul(sub(1,smoothstep(.45,1,x.div(max(open,.1))))).mul(smoothstep(L.mul(.7),L.mul(1.3),d)))).toVar()
  // What she stirs up lies in patches, and stays where it was stirred.
  const p=at.add(grain).toVar()
  const lump=noise(p.mul(.55)).mul(.55).add(noise(p.mul(1.7).add(3.1)).mul(.45)).toVar(),fine=noise(p.mul(4.3)).toVar()
  // Wavelength still follows speed. A broad bow can push a breaking
  // shoulder of water even at a small fraction of hull speed.
  const broad=smoothstep(3,4.7,hb).mul(smoothstep(.6,5.2,v)).toVar()
  const push=max(drive,broad.mul(min(v,13).mul(.029).add(.36))).toVar()
  const foamy=smoothstep(.1,ship.mul(.21).add(.38),push).toVar(),since=age
  // Foam behind the transom rolls into eddies and wears out in
  // about two hull lengths. The diverging waves carry on past it.
  const wide=max(hb.mul(broad.mul(.21).add(.69)),side).add(sqrt(since).mul(.44)).toVar()
  const cross=abs(k.x.add(eddy.mul(wide,.56))).div(wide).toVar()
  const churn=smoothstep(.85,1.03,along).mul(smoothstep(1.1,3,along).oneMinus(),ship,
   smoothstep(.37,1.3,cross).oneMinus(),lump.pow2().mul(1.58).add(fine.mul(.39),.12))
  const fore=smoothstep(0,.065,along).mul(smoothstep(.19,.48,along).oneMinus())
  const lip=side.add(.12,hb.mul(push,.19),eddy.mul(.45))
  const bow=bell(x.sub(lip).div(hb.mul(.15).add(.31))).mul(fore,push.mul(1.51).add(slam.mul(1.35)),ship,lump.mul(1.24).add(.41))
  const V=bell(off.mul(1.35)).mul(fade,foamy,lump.mul(.6).add(.37),ship.mul(.85).add(.15)).toVar()
  h.addAssign(bow.mul(.27).add(V.mul(.17)))
  const curl=arm.mul(fore,ship,fine,lump)
  // A skiff leaves a thin pair of seams, widening past the stern.
  const path=side.add(max(0,d.sub(L)).mul(.14,ship.oneMinus()))
  const skirt=bell(x.sub(path).div(ship.mul(.21).add(.14))).mul(smoothstep(0,.08,along),
   smoothstep(.84,ship.mul(-1.35).add(2.4),along).oneMinus(),fine.mul(.7).add(.33))
  // At speed, broken water from the shoulders spills out to
  // either side. Leave clear gaps between it and the stern wash.
  const rush=smoothstep(.19,.94,drive).toVar()
  const rim=hb.mul(.86).add(d.mul(.25),eddy.mul(hb,.68))
  const spread=hb.mul(rush.mul(.28).add(.17)).add(d.mul(.025))
  const spill=bell(x.sub(rim).div(spread)).mul(ship,rush,smoothstep(.15,.57,along),
   smoothstep(.71,2.38,along).oneMinus(),smoothstep(.29,.75,lump),fine.mul(.88).add(.57))
  const froth=foamy.mul(churn.mul(rush.mul(.21).add(.6)).add(curl)).add(spill,bow,
   skirt.mul(foamy.mul(rush.mul(.23).add(.22)).add(ship.mul(.14)))).toVar()
  If(wheels.greaterThan(.5),()=>{
   const after=max(0,d.sub(L.mul(.5))).toVar(),t=after.div(v).toVar()
   const track=hb.mul(select(halfWidth.greaterThan(0),1.19,.86)).add(t.mul(.12),eddy.mul(.88))
   const road=bell(x.sub(track).div(add(1,mul(.22,t)))).mul(smoothstep(0,3,after)).toVar()
   froth.addAssign(drive.mul(1.65,road).mul(exp(t.negate().div(6))).mul(add(.1,mul(1.5,lump).mul(lump)).add(mul(.5,fine).mul(lump))))
   h.addAssign(mul(.09,drive).mul(road).mul(sin(after.mul(1.35))).mul(exp(t.negate().div(5))).mul(seen))
  })
  // Two waves that meet do not make a wall.
  // Feather the stern shadow. A hard end to the last strip used to
  // print a rectangle even under a stationary paddle boat.
  const shade=sub(1,smoothstep(.78,1,d.div(L))).mul(sub(1,smoothstep(side.mul(.55),side.add(.95),x))).mul(smoothstep(0,.16,d.div(L))).toVar()
  // A swimmer leaves a small pressure wave at the shoulders and
  // broken bubbles at the kick. The two feet share one narrow trail.
  If(wheels.lessThan(0),()=>{
   const fast=smoothstep(.54,3.95,v),behind=smoothstep(.52,1.12,along)
   const tail=age.mul(-1.15).exp().mul(smoothstep(1.4,8,d).oneMinus())
   const width=age.sqrt().mul(.2).add(.19)
   const kick=bell(k.x.add(eddy.mul(.4)).div(width)).mul(behind,tail)
   const stroke=smoothstep(.31,.68,fine.mul(.67).add(lump.mul(.44)))
   froth.assign(kick.mul(stroke,fast.mul(.71).add(.08)))
   const arms=bell(x.sub(d.mul(.31).add(.16)).div(.19)).mul(smoothstep(.01,.42,d),tail)
   h.assign(arms.mul(feather,.047).add(kick.mul(fine.sub(.46),.13)).mul(drive))
   shade.assign(0);V.assign(0)
  })
  // A wake should only tilt a facet by a few degrees. In a turn the
  // strip folds over itself and screen derivatives can grow unbounded.
  const slope=vec2(dFdx(h.mul(end)),dFdy(h.mul(end))).div(texel).toVar()
  slope.mulAssign(mul(.47,add(.42,mul(.82,lump))).div(add(1,length(slope).mul(2))))
  // Away from the hull, negative alpha carries the height of
  // the Kelvin arms. Only the bow and the stirred centre turn white.
  return vec4(min(froth.mul(end),1.4),slope,shade.sub(V.mul(end,.23)))
 })
 m.outputNode=paint()
 return m
}
