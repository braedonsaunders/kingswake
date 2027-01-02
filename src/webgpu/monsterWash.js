// What something huge does to the water, painted into the same map as every
// wake, so the lake's own froth, ripples and darkening draw it: torn froth where
// a limb breaks the surface, rings running out from it, and the black shape of
// what is still underneath.
import * as T from 'three/webgpu'
import {instanceIndex,attribute,varying,uniform,vec2,vec4,Fn,smoothstep,If,mix,max,min,length,sin,exp} from 'three/tsl'
import {painted} from './water.js'
import {noise} from './lightField.js'

const room=160,FROTH=0,RING=1,SHADE=2
export function monsterWash(scene,frame){
 const geo=new T.InstancedBufferGeometry(),indices=[]
 // place: world x and z, then metres from the middle of the patch.
 // form: which kind, how strong, and two sizes that go with the kind.
 const place=new T.BufferAttribute(new Float32Array(room*16),4).setUsage(T.DynamicDrawUsage)
 const form=new T.BufferAttribute(new Float32Array(room*16),4).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<room*4;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3)
 geo.setAttribute('place',place);geo.setAttribute('form',form);geo.setIndex(indices);geo.instanceCount=2
 const m=painted('Monster wash',{depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
 // Keeps the torn pattern lying still on the water when the map moves.
 const grain=uniform(new T.Vector2())
 const a=attribute('place','vec4'),point=varying(a.xy).add(grain),at=varying(a.zw),data=varying(attribute('form','vec4'))
 const tile=frame.element(instanceIndex),uv=a.xy.sub(tile.xy).mul(tile.z),row=varying(uv.y)
 m.vertexNode=vec4(uv.x.mul(2),uv.y.negate().add(.5).sub(instanceIndex.toFloat()),0,1)
 m.outputNode=Fn(()=>{
  row.abs().greaterThan(.5).discard()
  const kind=data.x,strength=data.y,one=data.z,two=data.w
  const curl=noise.sample(point.mul(.055)).level(0).gb.sub(.5).toVar()
  const rough=noise.sample(point.mul(.14).add(curl.mul(.35))).level(0).g.toVar()
  const fine=noise.sample(point.mul(.43).sub(curl)).level(0).b.toVar()
  const out=vec4(0).toVar()
  const r=length(at).toVar()
  If(kind.lessThan(FROTH+.5),()=>{
   // one is the limb, two how far it throws. Sheets torn open, thickest
   // against the hide and gone in rags at the rim.
   const p=r.add(curl.x.mul(two.mul(.75))).add(curl.y.mul(two.mul(.35))).toVar()
   const lip=smoothstep(one.mul(.5),one,p).mul(smoothstep(one,two,p).oneMinus()).toVar()
   const torn=smoothstep(.34,.72,rough.add(fine.mul(.45)).sub(.22).add(lip.mul(.28)))
   const froth=lip.mul(torn).mul(strength,1.5)
   const slope=at.div(max(r,.1)).mul(sin(p.sub(one).mul(3.6)).mul(lip,strength,.2))
   out.assign(vec4(froth,slope,0))
  }).ElseIf(kind.lessThan(RING+.5),()=>{
   // A swell running outward: one is its radius now, two its breadth.
   const off=r.add(curl.x.mul(two)).sub(one).div(two).toVar(),band=exp(off.mul(off).negate())
   const froth=band.mul(smoothstep(.5,.72,rough.add(fine.mul(.3)))).mul(strength,.55)
   out.assign(vec4(froth,at.div(max(r,.1)).mul(off.mul(band,strength,-.42)),0))
  }).Else(()=>{
   // A shadow under the skin of the lake: one is half its length, two half
   // its breadth. at runs along and across.
   const along=max(at.x.abs().sub(one),0),away=length(vec2(along,at.y.add(curl.x.mul(two,.5)))).div(two)
   out.assign(vec4(0,0,0,smoothstep(.35,1,away).oneMinus().mul(strength)))
  })
  const edge=smoothstep(.9,1,max(at.x.abs().div(data.z.add(data.w).add(1)),at.y.abs().div(data.z.add(data.w).add(1)))).oneMinus()
  return out.mul(mix(1,edge,smoothstep(1.5,.5,kind)))
 })()
 const mesh=new T.Mesh(geo,m)
 mesh.frustumCulled=false;mesh.visible=false;mesh.name='Monster wash';scene.add(mesh)
 let n=0
 // A quad centred at (x,z), its long side along (ux,uz).
 function quad(x,z,ux,uz,halfLong,halfWide,kind,strength,one,two){
  if(n>=room*4||Math.abs(strength)<=.01)return
  for(const i of [-1,1])for(const j of [-1,1]){
   const p=i*halfLong,q=j*halfWide
   place.setXYZW(n,x+ux*p-uz*q,z+uz*p+ux*q,p,q)
   form.setXYZW(n++,kind,strength,one,two)
  }
 }
 return {
  froth(x,z,limb,throws,strength){quad(x,z,1,0,throws*1.5,throws*1.5,FROTH,strength,limb,throws)},
  // The lake heaves up over something coming: nothing dark, only higher.
  swell(x,z,radius,strength){quad(x,z,1,0,radius*1.4,radius*1.4,SHADE,-strength,0,radius)},
  ring(x,z,radius,breadth,strength){const h=radius+breadth*2.5;quad(x,z,1,0,h,h,RING,strength,radius,breadth)},
  // From one point to another, so wide.
  shade(ax,az,bx,bz,wide,strength){
   const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1
   quad((ax+bx)/2,(az+bz)/2,dx/l,dz/l,l/2+wide,wide*1.4,SHADE,strength,l/2,wide)
  },
  // Handed to the wake map once a frame, about its own origin.
  flush(ox,oz){
   mesh.visible=!!n
   if(!n)return false
   grain.value.set((ox%512+512)%512,(oz%512+512)%512)
   for(let i=0;i<n;i++){place.array[i*4]-=ox;place.array[i*4+1]-=oz}
   for(const q of [place,form]){q.clearUpdateRanges();q.addUpdateRange(0,n*4);q.needsUpdate=true}
   geo.setDrawRange(0,n/4*6);n=0
   return true
  }
 }
}
