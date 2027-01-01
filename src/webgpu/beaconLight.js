import * as T from 'three/webgpu'
import {If,vec3,dot,length,smoothstep,uniform} from 'three/tsl'

// Only the closest lighthouse in range can light the scene. Its position
// is relative to the eye so the narrow end stays on the lens across the lake.
const lamp=uniform(new T.Vector4(0,0,0,0)),axis=uniform(new T.Vector4()),tint=uniform(new T.Color()),pulse=uniform(0),dip=uniform(0)
export function sweepLight(x,y,z,power,dx,dz,reach,height,colour,flash,slope=0){
 dip.value=slope
 lamp.value.set(x,y,z,power)
 axis.value.set(dx,dz,reach,height)
 tint.value.set(colour)
 pulse.value=flash
}
export function clearSweep(){lamp.value.w=0}

// A plume only catches the light where it crosses the shaft. The
// compositing pass still draws the illuminated air in front of it.
export function beamAt(hit){
 const c=vec3(0).toVar()
 If(lamp.w.greaterThan(.001),()=>{
  const offset=hit.sub(lamp.xyz),dir=vec3(axis.x,dip.negate(),axis.y).normalize()
  const along=dot(offset,dir),run=along.abs().div(axis.z)
  const distance=offset.sub(dir.mul(along)).length().div(along.abs().mul(dip.greaterThan(0).select(.21,.038)).add(.22))
  c.assign(tint.mul(lamp.w,dip.greaterThan(0).select(smoothstep(0,.4,along),1),distance.pow2().mul(-1.8).sub(run.mul(4.5)).exp(),smoothstep(.6,1,run).oneMinus(),.29))
 })
 return c
}

export function inBeam(c,p,z,u,transmission){
 If(lamp.w.greaterThan(.001).and(z.greaterThan(0)),()=>{
  const hit=u.viewTo.mul(p).toVar(),distance=length(hit).max(.001).toVar(),ray=hit.div(distance)
  // A hand lamp has a single, downward beam. Integrate a soft cone
  // along the eye ray only as far as the first opaque surface. The same
  // angular falloff at that surface makes a long oval on grazing water.
  If(dip.greaterThan(0),()=>{
   const dir=vec3(axis.x,dip.negate(),axis.y).normalize().toVar()
   const face=dot(ray,dir),v=ray.sub(dir.mul(face)).toVar()
   const closest=dot(lamp.xyz,v).div(dot(v,v).max(.0001)).clamp(0,distance).toVar()
   const gap=ray.mul(closest).sub(lamp.xyz),run=dot(gap,dir).toVar()
   const fog=u.mist.sqrt(),width=run.max(0).mul(fog.mul(.045).add(.172)).add(.15)
   const radial=gap.sub(dir.mul(run)).div(width).toVar()
   const air=dot(radial,radial).mul(-1.75).exp().mul(smoothstep(0,.58,run),smoothstep(8,axis.z,run).oneMinus(),
    fog.mul(.24).add(.072),smoothstep(0,.7,closest),smoothstep(width.negate(),width,distance.sub(closest)))
   const b=hit.sub(lamp.xyz),fall=dot(b,dir).toVar(),off=b.sub(dir.mul(fall)).div(fall.max(0).mul(.19).add(.18)).toVar()
   const spot=dot(off,off).mul(-1.64).exp().mul(smoothstep(0,.5,fall),smoothstep(13,axis.z,fall).oneMinus(),transmission)
   c.addAssign(tint.mul(lamp.w,air.add(spot.mul(c.mul(.75).add(.54)))))
  }).Else(()=>{
  const dir=vec3(axis.x,0,axis.y),reach=axis.z
  // Closest approach of the eye ray to the two opposed shafts. Cut
  // the illuminated air off at the first surface, including the water.
  const face=dot(ray,dir).toVar(),v=ray.sub(dir.mul(face)).toVar()
  const crossing=dot(v,v).toVar(),t=dot(lamp.xyz,v).div(crossing.max(.0001)).toVar()
  const at=ray.mul(t).sub(lamp.xyz),along=dot(at,dir).toVar(),r=along.abs().div(reach)
  const width=along.abs().mul(.038).add(.22).toVar(),off=at.sub(dir.mul(along)).div(width).toVar()
  const ends=smoothstep(width.negate(),width,t).mul(smoothstep(width.negate(),width,distance.sub(t)))
  const clear=d=>d.mul(u.visibility).pow2().negate().exp()
  // Fog hides the landscape first. The light scattered towards the eye
  // in front of the lamp still draws the sweep across a bank.
  const mist=u.mist.sqrt(),carry=transmission.sqrt().mul(.43).add(.57)
  const beam=dot(off,off).mul(-1.8).sub(r.mul(4.5)).exp().mul(ends,clear(t),smoothstep(.001,.055,crossing),smoothstep(.6,1,r).oneMinus(),
   mist.mul(.157).add(.026),face.pow2().pow2().mul(.85).add(1),carry)
  // Looking straight down the shaft, a brief glint takes its place.
  const depth=dot(lamp.xyz,ray).toVar(),gap=lamp.xyz.sub(ray.mul(depth)).toVar()
  const spread=depth.max(0).mul(.0054).add(.17)
  const flash=dot(gap,gap).negate().div(spread.pow2()).exp().mul(smoothstep(0,1,depth),
   smoothstep(-1,.25,distance.sub(depth)),clear(depth),mist.mul(.08).add(pulse.mul(mist.add(.48))))
  // The lower fringe grazes the deck and widens to a dim pool on the shore.
  const b=hit.sub(lamp.xyz).toVar(),run=dot(b,dir).abs().toVar()
  const across=b.x.mul(axis.y).sub(b.z.mul(axis.x)).div(run.mul(.13).add(.47))
  const below=b.y.add(run.mul(.08)).div(run.mul(.21).add(axis.w.mul(.55),.8))
  const pool=across.pow2().add(below.pow2(),run.mul(.024)).negate().exp()
   .mul(smoothstep(.35,2,run),smoothstep(.24,.72,run.div(reach)).oneMinus(),clear(distance))
  c.addAssign(tint.mul(lamp.w,beam.add(flash,c.mul(1.6).add(.038).mul(pool,transmission))))
  })
 })
}
