import * as T from 'three/webgpu'
import {Fn,uniform,attribute,vec2,vec3,vec4,mix,smoothstep,positionGeometry,modelWorldMatrix,modelViewMatrix,cameraWorldMatrix,
 cameraProjectionMatrix,screenSize,varying,varyingProperty,step} from 'three/tsl'
import {moving,live,anchored} from './land.js'

function wn(p){
 const i=p.floor(),f=p.fract(),w=f.mul(f,f.mul(-2).add(3))
 const h=q=>q.dot(vec2(127.1,311.7)).sin().mul(43758.5453).fract()
 return mix(mix(h(i),h(i.add(vec2(1,0))),w.x),mix(h(i.add(vec2(0,1))),h(i.add(1)),w.x),w.y)
}

// Heaps of water stretch into cords, then break up into beads.
export function waterfall(clock){
 const run=attribute('run','vec3'),c=attribute('color','vec3'),t=live(clock),x=run.x,y=run.y,drop=run.z
 const sway=wn(vec2(x.mul(.7),y.mul(.3).sub(t.mul(.8)))).mul(.35)
 const layer=(a,b,d,e,f,g)=>wn(vec2(x.mul(a).add(sway.mul(b)),mix(y.mul(d).sub(t.mul(e)),y.mul(f).sub(t.mul(g)),drop)))
 const heaps=layer(.95,1,.55,.8,.27,1.45),cords=layer(4.1,2,1.1,1.7,.46,2.6)
 const hairs=layer(11.5,3,2.3,3.6,.8,4.9),beads=layer(19,0,7,9,4.6,29)
 const thick=heaps.mul(.38).add(cords.mul(.34),hairs.mul(.2),beads.mul(.12))
 const white=mix(smoothstep(.5,.74,thick.add(hairs.sub(.5).mul(.1))),smoothstep(.3,.68,thick),drop)
 const edge=smoothstep(.02,.34,c.r.mul(1.25).sub(thick.oneMinus().mul(.62),drop.mul(.16,cords.oneMinus())))
 const gap=drop.mul(smoothstep(.34,.2,thick),.7)
 return {key:'falls',colour:()=>mix(vec3(.052,.056,.034),mix(vec3(.3,.36,.36),vec3(.72,.78,.8),smoothstep(.42,.8,thick.add(beads.sub(.5).mul(.12)))),white),
  cut:()=>edge.mul(mix(.5,.97,white),gap.oneMinus(),c.g),rough:()=>mix(.12,.6,white),glow:()=>vec3(.012,.018,.02).mul(white),
  bump:({at,normal})=>{
   const {near}=anchored(at)
   const along=near.dFdx().negate(),down=near.dFdy().negate(),u=down.cross(normal),v=normal.cross(along),d=along.dot(u)
   const g=u.mul(thick.dFdx()).add(v.mul(thick.dFdy())).mul(d.sign(),mix(.16,.42,drop)),limit=d.abs().mul(1.4)
   return normal.mul(d.abs()).sub(g.clamp(limit.negate(),limit)).normalize()
  }}
}

export function boil(clock){
 const t=live(clock),q=varying(positionGeometry.xz),r=q.length(),out=q.div(r.max(.05))
 const m=varying(positionGeometry.xz.mul(vec2(modelWorldMatrix.element(0).xyz.length(),modelWorldMatrix.element(2).xyz.length())))
 const p=t.mul(.42).fract(),k=p.mul(2).oneMinus().abs()
 const froth=v=>wn(v.mul(1.5)).mul(.5).add(wn(v.mul(4.1).add(3)).mul(.33),wn(v.mul(9.7)).mul(.2))
 const lace=mix(froth(m.sub(out.mul(p,2.1))),froth(m.sub(out.mul(p.add(.5).fract(),2.1)).add(7.3)),k)
 const need=mix(.18,.86,smoothstep(.05,1,r)),foam=smoothstep(need,need.add(.2),lace.add(r.mul(9).sub(t.mul(3.4)).sin().mul(.12,r.oneMinus())))
 return {key:'boil',colour:()=>mix(vec3(.34,.4,.38),vec3(.76,.82,.83),smoothstep(.35,.7,lace)),cut:()=>foam.mul(smoothstep(.72,1,r).oneMinus(),.94)}
}

export function pool(clock,shallow,warm){
 const t=live(clock).mul(.7),thin=uniform(new T.Color(shallow)),rim=attribute('rim','float'),gain=uniform(warm?.5:.32)
 const q=varying(positionGeometry.xz).mul(1.7),height=p=>wn(p.add(t.mul(.4))).add(wn(p.mul(2.3).sub(t.mul(.7))).mul(.6)),a=height(q)
 return {key:'pool',colour:({colour})=>mix(colour,thin,smoothstep(.45,1,rim).mul(.8)),cut:()=>smoothstep(.72,1,rim).mul(.75).oneMinus(),
  bump:({normal})=>normal.add(vec3(a.sub(height(q.add(vec2(.09,0)))),0,a.sub(height(q.add(vec2(0,.09))))).mul(gain)).normalize()}
}

// Turn a displacement on the camera plane back into the site's own frame.
function billboard(offset){
 const world=cameraWorldMatrix.mul(vec4(offset,0,0)).xyz
 const axis=i=>modelWorldMatrix.element(i).xyz
 const along=v=>world.dot(v).div(v.dot(v).max(1e-9))
 return vec3(along(axis(0)),along(axis(1)),along(axis(2)))
}
export function mist(clock,tint,strength){
 const m=new T.MeshBasicNodeMaterial({name:'Mist',transparent:true,depthWrite:false,fog:false})
 const site=attribute('site','vec4'),seed=attribute('seed','vec3'),power=uniform(strength),colour=uniform(tint)
 const opacity=varyingProperty('float'),q=varying(positionGeometry.xy.mul(2))
 m.positionNode=moving(clock,time=>{
  const t=time.mul(seed.x.mul(.05).add(.09)).add(seed.y).fract()
  const p=site.xyz.add(vec3(seed.x.mul(40).add(seed.y.mul(9)).sin(),0,seed.x.mul(70).add(seed.y.mul(5)).cos()).mul(site.w,t.mul(.6).add(.25)),vec3(0,seed.z.mul(t,1.3),0))
  const depth=modelViewMatrix.mul(vec4(p,1)).z.negate()
  opacity.assign(t.mul(3.14159).sin().mul(smoothstep(1,5,depth),smoothstep(120,260,depth).oneMinus()))
  return p.add(billboard(positionGeometry.xy.mul(site.w,t.mul(1.5).add(1.1))))
 })
 m.outputNode=Fn(()=>{
  const a=q.dot(q).oneMinus().max(0).pow2().mul(opacity,power)
  a.lessThan(.003).discard()
  return vec4(colour,a)
 })()
 return m
}

export function fireflies(clock,size){
 const m=new T.MeshBasicNodeMaterial({name:'Fireflies',transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending})
 const way=attribute('way','vec4'),site=attribute('site','vec3'),tint=attribute('tint','vec3')
 const dpr=uniform(Math.min(2,globalThis.devicePixelRatio||1)),scale=uniform(150*size),power=uniform(0)
 const light=varyingProperty('vec3'),q=varying(positionGeometry.xy)
 m.positionNode=moving(clock,t=>{
  const p=site.add(vec3(t.mul(way.x).add(way.w).sin().mul(1.1).add(t.mul(way.y,1.7).sin().mul(.5)),
   t.mul(way.y).add(way.w.mul(2)).sin().mul(.45),t.mul(way.z).add(way.w).cos().mul(1.1)))
  const b=smoothstep(.1,.9,t.mul(way.x.add(.7)).add(way.w.mul(7)).sin()).mul(power)
  light.assign(tint.mul(b))
  const z=modelViewMatrix.mul(vec4(p,1)).z.negate(),pixels=scale.div(z).min(26).mul(dpr,step(.02,b))
  const width=pixels.mul(z,2).div(screenSize.y.mul(cameraProjectionMatrix.element(1).y))
  return p.add(billboard(positionGeometry.xy.mul(width)))
 })
 m.outputNode=Fn(()=>{
  const d=q.dot(q).mul(4)
  d.greaterThan(1).discard()
  return vec4(light.mul(d.add(.05).reciprocal().mul(.08).sub(.076).max(0).add(smoothstep(.06,0,d).mul(.4)),2.4),1)
 })()
 return {m,power}
}
