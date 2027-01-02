import * as T from 'three/webgpu'
import {Fn,vec2,vec3,vec4,uniform,attribute,uv,mix,max,min,step,smoothstep,dot,abs,normalize,varying,
 positionGeometry as p,positionLocal,positionPrevious,normalViewGeometry,positionView,positionViewDirection,
 modelWorldMatrix,modelWorldMatrixInverse,cameraPosition,modelViewMatrix,cameraViewMatrix,cameraProjectionMatrix,faceDirection,texture} from 'three/tsl'
import {inputs} from './water.js'
import {fleck} from './imageNoise.js'
import {frames} from './places.js'
import {sprayMaterial} from './imageDrops.js'

const mixOver={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}
const fade=(h,d)=>h.mul(d).pow2().negate().exp()
const pulse=q=>q.sin().mul(.5).add(.5)
const timed=(n,d=2)=>uniform(+n.toFixed(d))

function paint(name,uniforms,output,options={}){
 const m=new T.MeshBasicNodeMaterial({name:'Echo'+name,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false,...options})
 m.outputNode=Fn(output)()
 m.uniforms=uniforms
 return m
}

// Both the veil and the paint break up at the same edge. The veil writes
// depth first, so a visitor cannot see the far side through the near one.
export function ghostly(u,{lit=false,swim=0,plain=false,map=null,glow=1,see=.86,chart=0,dim=false}={}){
 const cells={...u,glow:{value:glow},see:{value:see},map:{value:map}}
 const {k,t,power,top,haze,burn,tint,glow:light,see:alpha}=inputs(cells,'k t power top haze burn tint glow see')
 const at=varying(positionLocal),radius=timed(chart,1)
 function reveal(){
  const grain=fleck(at.mul(1.9)).mul(.62).add(fleck(at.mul(6.7).add(3)).mul(.38)).toVar()
  const front=k.mul(1.34).sub(.16).sub(at.y.div(top).saturate().mul(.2))
  grain.greaterThan(front).discard()
  if(chart)at.xz.length().greaterThan(radius.mul(grain.mul(-.07).add(.97))).discard()
  return {front,grain}
 }
 const m=paint(lit?' · lit':'',cells,()=>{
  const {front,grain}=reveal(),n=normalize(normalViewGeometry)
  const rim=abs(dot(n,positionViewDirection)).oneMinus().max(0).pow(2.2)
  const up=dot(n,cameraViewMatrix[1].xyz).mul(faceDirection,.5).add(.5)
  let c=plain?dim?vec3(.16,.12,.1):vec3(.62,.6,.56):attribute('color','vec3')
  if(map){
   const q=texture(map,uv())
   q.a.lessThan(.1).discard()
   c=q.rgb
  }
  if(!chart)c=max(vec3(0),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12))
  if(lit)c=c.mul(t.mul(2.3).add(at.x.mul(3),at.z.mul(2)).sin().mul(.35).add(2.2),light)
  else{
   const pass=pulse(at.y.mul(.9).add(at.x.mul(.22),grain.mul(2)).sub(t.mul(.8))).pow(12)
   const well=max(0,at.y).mul(-1.5).exp()
   if(chart)c=c.mul(up.mul(up,.95).add(.22)).add(tint.mul(.02))
   else{
    const haze=tint.mul(up.mul(.07).add(.03,pass.mul(.08),well.mul(.13)),grain.mul(.6).add(.7))
    c=c.mul(up.mul(up,.72).add(.12)).add(haze).mul(burn.mul(.75).oneMinus()).add(tint.mul(rim,.72))
   }
   const hot=pulse(t.mul(5).add(at.x.mul(1.7),at.z,grain.mul(9)))
   c=c.add(vec3(1,.3,.06).mul(burn,grain.mul(.75).add(.25),hot))
  }
  const edge=smoothstep(0,.14,front.sub(grain)).oneMinus().mul(smoothstep(.9,1,k).oneMinus())
  c=c.add(tint.mul(edge,2.2))
  if(chart)c=c.add(tint.mul(smoothstep(.86,.97,at.xz.length().div(radius)),.7))
  return vec4(c.mul(power,fade(haze,positionView.z)),min(1,lit?alpha:alpha.mul(rim.mul(.18).add(.82))).mul(smoothstep(0,.3,k)))
 },mixOver)
 m.veil=paint(' veil',cells,()=>{reveal();return vec4(0)},{depthWrite:true,colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2})
 if(swim){
  const speed=timed(3.4/swim,3),wide=timed(swim*.16,3),size=timed(swim),clock=frames(u.t)
  const sway=t=>vec3(smoothstep(-.35,1,p.z.div(size).mul(.5).add(.3)).pow2().mul(wide,p.z.mul(speed).sub(t.mul(2.6)).sin()),0,0)
  m.positionNode=m.veil.positionNode=Fn(()=>{positionPrevious.addAssign(sway(clock.y));return positionLocal.add(sway(clock.x))})()
 }
 return m
}

export function sheetMaterial(u,kind,width,depth,w0,edge,cut){
 const cells={...u,w0:{value:w0}},{k,t,power,haze,tint,w0:grid}=inputs(cells,'k t power haze tint w0')
 const size=uniform(new T.Vector2(+((width/2).toFixed(1)),+((depth/2).toFixed(1))))
 const border=timed(edge,1),start=timed(cut,1),end=timed(cut+.5,1)
 const m=paint(' '+kind,cells,()=>{
  const q=p.xz
  let c,a
  if(kind==='sea'){
   const x=q.x.mul(.9).add(t.mul(.8),q.y.mul(.7).sub(t.mul(.5)).sin().mul(1.6))
   const y=q.y.mul(1.1).sub(t.mul(.6)).add(q.x.mul(.6).sin().mul(1.4))
   const w=abs(x.sin().mul(y.sin())).oneMinus().max(0).pow(7)
   c=tint.mul(w.mul(.6).add(.05));a=w.mul(.2).add(.1)
  }else if(kind==='flow'){
   const w=fleck(vec3(q.x.mul(.5),q.y.mul(.16).sub(t.mul(1.5)),t.mul(.2)))
   const v=fleck(vec3(q.x.mul(1.6),q.y.mul(.5).sub(t.mul(3.6)),2))
   const foam=smoothstep(.5,.92,w.mul(.6).add(v.mul(.5)))
   c=mix(tint.mul(.1),vec3(.85,.95,1),foam).mul(.9);a=foam.mul(.5).add(.32)
  }else if(kind==='ice'){
   const w=fleck(vec3(q.mul(.35),1)),v=fleck(vec3(q.mul(1.7),4))
   const crack=smoothstep(0,.035,abs(w.sub(.5))).oneMinus().add(smoothstep(0,.03,abs(fleck(vec3(q.mul(.9).add(7),2)).sub(.5))).oneMinus().mul(.6))
   c=vec3(.62,.8,.95).mul(v.mul(.22).add(.3)).add(tint.mul(crack,.6));a=.8
  }else{
   const g=abs(q.div(grid).fract().sub(.5)),w=smoothstep(.47,.5,max(g.x,g.y))
   c=tint.mul(w);a=w.mul(.7)
  }
  const e=size.sub(abs(q))
  let f=smoothstep(0,border,min(e.x,e.y).sub(fleck(vec3(q.mul(.4),9)).mul(2))).mul(smoothstep(.15,.8,k),fade(haze,positionView.z))
  if(cut)f=f.mul(smoothstep(start,end,q.length().add(fleck(vec3(q.mul(1.4),1)).mul(.5))))
  return vec4(c.mul(power,f),f.mul(a))
 },mixOver)
 // Count ice a stride nearer so no wave comes through it.
 if(kind==='ice')m.vertexNode=Fn(()=>{
  const v=modelViewMatrix.mul(vec4(p,1)),q=cameraProjectionMatrix.mul(v)
  const n=cameraProjectionMatrix.mul(v.add(vec4(0,0,min(2.6,v.z.mul(-.4)),0)))
  return vec4(q.xy,n.w.greaterThan(.1).select(n.z.div(n.w).mul(q.w),q.z),q.w)
 })()
 return m
}

export function lineMaterial(u,s,hot,speed,high){
 const cells={...u,drawn:{value:1},length:{value:s}},{k,t,power,haze,tint,drawn,length}=inputs(cells,'k t power haze tint drawn length')
 const rate=timed(speed)
 return paint(' line',cells,()=>{
  const q=attribute('run','vec2'),e=high?smoothstep(-1,1,q.y).oneMinus().pow2().mul(.8):q.y.pow2().oneMinus()
  const a=fleck(vec3(q.x.mul(.06),q.y.mul(1.3),t.mul(.35,rate))),b=fleck(vec3(q.x.mul(.3).sub(t.mul(rate)),q.y.mul(3),t.mul(.8)))
  const n=mix(a,b,.4),end=drawn.mul(length)
  const c=hot?mix(vec3(1,.13,.01),vec3(1,.72,.24),smoothstep(.42,.75,n)).mul(smoothstep(.35,.8,n).mul(2.8).add(.5)):tint.mul(n.mul(1.3).add(.5))
  const f=e.pow2().mul(smoothstep(end.sub(4),end.add(4),q.x).oneMinus(),smoothstep(0,.6,k),fade(haze,positionView.z.mul(.35)))
  return vec4(c.mul(f,power),1)
 },{blending:T.AdditiveBlending})
}

// Light that has not yet settled into the shape of the vision.
export function mote(u){
 const {k,power,haze,idle,screen,top,tint}=inputs(u,'k power haze idle screen top tint')
 return sprayMaterial('Echo motes',u.t,(t,at,s)=>{
  const e=smoothstep(0,1,k.mul(1.7).sub(s.x.mul(.62))),loose=step(.86,s.w)
  const a=s.y.mul(6.283).add(t.mul(s.z.mul(.2).add(.12))),r=s.z.mul(11).add(3).mul(e.oneMinus())
  const xz=at.xz.mul(e.oneMinus().mul(.25).add(1)).add(vec2(a.cos(),a.sin()).mul(r))
  const y=mix(s.w.pow2().mul(2.6,t.mul(.4).add(s.y.mul(6.3)).sin().mul(.5).add(1)).add(.15),at.y,e.pow2())
  const up=t.mul(s.z.mul(.08).add(.05)).add(s.y).fract()
  const drift=vec3(t.mul(.7).add(s.y.mul(40)).sin().mul(.5),up.mul(top,.55),t.mul(.6).add(s.x.mul(40)).cos().mul(.5))
  const point=mix(vec3(xz.x,y,xz.y),at,e).add(drift.mul(loose,e))
  return {point,light(range){
   const w=s.z.pow2().mul(.034).add(.016).mul(e.mul(-.4).add(1.4),screen).div(max(.4,range))
   const glow=mix(step(s.x,idle).mul(.9),mix(1,loose.greaterThan(.5).select(up.oneMinus().mul(.9),.16),e),smoothstep(0,.12,k))
   return [w.clamp(1.6,9),min(1,w.div(1.6)).mul(glow,fade(haze,range))]
  }}
 },(a,q)=>{
  const d=dot(q,q)
  d.greaterThan(1).or(a.lessThan(.01)).discard()
  return vec4(tint.mul(.7).add(.3).mul(d.oneMinus().pow2(),a,power,1.5),1)
 })
}

export function meltMaterial(u,up,wide,size,every,fall){
 const cells={...u,force:{value:1}},{k,power,haze,screen,force}=inputs(cells,'k power haze screen force')
 const m=sprayMaterial('Echo melt',u.t,(t,at,s)=>{
  const life=s.w.mul(.4).add(.6).mul(timed(every,1)),cycle=t.div(life).add(s.x),age=cycle.fract().mul(life),turn=cycle.floor()
  const a=s.y.add(turn.mul(.618)).fract().mul(6.283),speed=s.z.add(turn.mul(.37)).fract().mul(.45).add(.55)
  const y=speed.mul(timed(up,1),force,age).sub(age.pow2().mul(.5,timed(fall,1)))
  const xz=vec2(a.sin(),a.cos()).mul(timed(wide,1),s.w.mul(.75).add(.25),age,.5,force)
  const hot=age.mul(-.62).exp(),point=vec3(xz.x,y,xz.y)
  return {point,light(range){
   const w=s.z.pow2().mul(.5).add(.1).mul(timed(size),screen).div(max(1,range))
   const c=mix(vec3(1,.13,.02),vec3(1,.72,.34),hot)
   return [w.clamp(1.6,26),c.mul(hot.mul(2.4).add(.35),step(0,y),smoothstep(0,.5,k),fade(haze,range.mul(.5)))]
  }}
 },(a,q)=>{
  const d=dot(q,q)
  d.greaterThan(1).or(a.r.lessThan(.01)).discard()
  return vec4(a.mul(d.oneMinus().pow2(),power,1.5),1)
 },{kind:'vec3'})
 m.uniforms=cells
 return m
}

export function swarmMaterial(u,h,fall,size,wild){
 const {k,power,haze,screen,tint}=inputs(u,'k power haze screen tint')
 return sprayMaterial('Echo swarm',u.t,(t,at,s)=>{
  const w=t.mul(s.x.mul(1.6).add(.6),timed(wild)),height=timed(h,1)
  const y=at.y.sub(t.mul(timed(fall),s.y.mul(.7).add(.6))).div(height).fract().mul(height)
  const x=w.add(s.y.mul(40)).sin().add(w.mul(2.7).add(s.z.mul(20)).sin().mul(.5))
  const z=w.mul(.9).add(s.x.mul(50)).cos().add(w.mul(2.3).add(s.y.mul(9)).cos().mul(.5))
  const point=vec3(at.x,y,at.z).add(vec3(x,w.mul(1.4).add(s.w.mul(30)).sin().mul(.7),z).mul(timed(.75*wild)))
  return {point,light(range){
   const width=timed(.03*size,3).mul(screen).div(max(.4,range)).clamp(1.4,12)
   return [width,step(s.w,k.mul(1.1).sub(.08)).mul(pulse(w.mul(9).add(s.x.mul(60))),fade(haze,range))]
  }}
 },(a,q)=>{
  const d=dot(q,q)
  d.greaterThan(1).discard()
  return vec4(tint.mul(.5).add(.5).mul(d.oneMinus(),a,power,1.3),1)
 })
}

export function dusk(){
 const d=uniform(0),tint=uniform(new T.Color()),r=dot(p.xy,p.xy)
 const m=paint(' dusk',{d,tint},()=>vec4(mix(vec3(1),tint.mul(.4).add(vec3(.06,.1,.17)).mul(r.mul(.38).oneMinus()),d),1),
  {side:T.FrontSide,depthTest:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor})
 m.vertexNode=vec4(p.xy,0,1)
 return m
}

// The stone shows a narrow seam nearby and a long ray from across the lake.
export function beacon(colour,ray=false){
 const tint=uniform(colour),power=uniform(ray?0:1),t=uniform(0)
 const m=paint(ray?' ray':' seam',{tint,power,t},()=>{
  const bell=(x,k)=>x.pow2().mul(-k).exp()
  if(ray){
   const q=uv(),x=abs(q.x.mul(2).sub(1))
   const w=bell(x,26).mul(.7).add(bell(x,5).mul(.3)).sub(.004)
   const f=q.y.mul(22).sub(t.mul(1.7)).sin().mul(.18).add(.82)
   return vec4(tint.mul(.75).add(.25).mul(max(0,w),q.y.oneMinus().pow(1.9),smoothstep(0,.05,q.y),f,power),1)
  }
  const q=uv().mul(2).sub(1),bend=q.y.mul(7).add(1).sin().mul(.05).add(q.y.mul(17).sin().mul(.03))
  const x=q.x.sub(bend).mul(q.y.mul(.5).add(1)),up=smoothstep(.45,.98,q.y).oneMinus().mul(smoothstep(-1,-.5,q.y))
  const hot=bell(x,420).mul(q.y.mul(9).sub(t.mul(2.3)).sin().mul(.2).add(.8))
  const soft=bell(x,26).mul(.34).add(bell(x,5).mul(.1,max(0,dot(q,q).oneMinus())))
  return vec4(mix(tint,vec3(1),.75).mul(hot,2.6).add(tint.mul(soft)).mul(up,power),1)
 },{blending:T.AdditiveBlending})
 const at=ray?modelWorldMatrix[3].xyz:modelWorldMatrix.mul(vec4(0,p.y,0,1)).xyz
 const dir=normalize(cameraPosition.xz.sub(at.xz)),side=vec2(dir.y,dir.x.negate())
 const offset=ray?side.mul(p.x,3.2):side.mul(p.z).add(dir.mul(.24))
 const world=at.add(vec3(offset.x,ray?p.y.mul(34):0,offset.y))
 m.positionNode=Fn(()=>{
  const local=modelWorldMatrixInverse.mul(vec4(world,1)).xyz
  positionPrevious.assign(local)
  return local
 })()
 return m
}
// Real shadflies make a dark column against the sky. Only a turning
// wing catches the lamp. Reuse the stone swarm's quads and motion pass.
export function lampSwarm(u){
 const {tint,screen}=inputs(u,'tint screen')
 return sprayMaterial('Shadflies',u.t,(t,at,s)=>{
  const w=t.mul(s.x.mul(1.3).add(.7)).add(s.z.mul(30))
  const rise=at.y.add(t.mul(s.y.mul(.052).add(.036))).fract()
  const up=rise.pow2().mul(9.8)
  const lean=up.mul(.53).sub(t.mul(.81))
  const drift=vec2(lean.sin().add(.86),lean.mul(.84).cos()).mul(up,.134)
  const circle=vec2(w.sin(),w.mul(.84).cos()).add(vec2(w.mul(3.8).cos(),w.mul(4.1).sin()).mul(.32))
  const width=up.mul(.106).add(.63)
  const p=at.xz.add(circle.mul(.53)).mul(width).add(drift)
  const y=up.sub(1.05).add(w.mul(3.2).sin().mul(.24))
  const point=vec3(p.x,y,p.y)
  const bright=pulse(w.mul(11)).pow(5).mul(1.25).add(s.w.mul(.18))
  const falloff=dot(point,point).mul(.41).add(1).reciprocal()
  const light=bright.mul(falloff.mul(.76).add(.087))
  const cover=smoothstep(0,.06,rise).mul(smoothstep(.78,1,rise).oneMinus())
  return {point,light(range){
   const px=screen.mul(s.z.mul(.024).add(.026)).div(max(.35,range))
   const a=cover.mul(smoothstep(84,110,range).oneMinus(),smoothstep(.16,.62,range))
   return [px.clamp(3.1,27),vec4(light,a,smoothstep(2,8,px),w.mul(.8).sin().add(s.w.mul(5)))]
  }}
 },(a,q)=>{
  const d=dot(q,q)
  d.greaterThan(1).discard()
  const x=q.x.mul(a.w.cos()).sub(q.y.mul(a.w.sin()))
  const y=q.y.mul(a.w.cos()).add(q.x.mul(a.w.sin()))
  const body=abs(x).mul(6).add(abs(y))
  const wing=abs(x).sub(.43).pow2().mul(5).add(y.add(abs(x).mul(a.x.add(.19))).pow2().mul(18))
  const mask=smoothstep(.53,1,min(body,wing)).oneMinus()
  const edge=mix(d.oneMinus(),mask,a.z)
  const glint=mix(1,smoothstep(.43,1,body),a.z)
  return vec4(vec3(.017,.01,.007).add(tint.mul(a.x,glint)),edge.mul(a.y,.94))
 },{kind:'vec4',blending:T.NormalBlending})
}
