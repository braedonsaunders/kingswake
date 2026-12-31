import {Fn,If,Loop,Break,cameraPosition,float,vec3,mix,smoothstep} from 'three/tsl'
import {row,day,radiance,zenith,horizon,deck,moving,beams,movers,lampAt,deckAt} from './lightField.js'
import {beamAt} from './beaconLight.js'

// Smoke takes the same sky, sun and moon as the rest of the lake.
// nightSky() in lightField.js has already scaled zenith, horizon and radiance
// down to moonlit or starlit levels, so night light needs no second crush.
export const smokeLight=Fn(([side,through])=>{
 const sky=zenith.mul(.35).add(horizon.mul(mix(1.1,.34,day)))
 const direct=float(side).clamp(0,1).mul(.18).add(.03,float(through).clamp(0,1).mul(.22))
 return sky.add(radiance.mul(direct))
})

// Lamps, ship decks, moving lanterns and the lighthouse beam only light
// the smoke where they reach, with the same height falloff as opaque walls.
export const smokeLamps=Fn(([at])=>{
 const out=beamAt(at.sub(cameraPosition)).mul(.55).toVar()
 const dusk=row(6).z
 If(dusk.greaterThan(.003),()=>{
  const q=lampAt(at.xz).toVar(),glow=float(0).toVar()
  If(row(deck+1).x.greaterThan(.004),()=>{q.addAssign(deckAt(at))})
  If(q.r.greaterThan(.0001),()=>{
   const d=vec3(q.g,q.a.sub(at.y.mul(q.r)),q.b).div(q.r)
   const h=d.xz.dot(d.xz).add(1.3)
   glow.addAssign(q.r.mul(h).div(h.add(d.y.pow2())).mul(dusk))
  })
  Loop(movers,({i})=>{
   If(float(i).greaterThanEqual(row(6).w),()=>{Break()})
   const m=row(i.add(moving)),beam=row(i.add(beams)),d=m.xyz.sub(at).toVar(),power=m.w.toVar()
   If(beam.w.greaterThan(0),()=>{
    const along=d.xz.dot(beam.xz).negate().clamp(0,beam.w).toVar()
    d.addAssign(beam.xyz.mul(along))
    power.mulAssign(smoothstep(.12,1,along.div(beam.w)).mul(.66).oneMinus().mul(smoothstep(.25,1.85,d.y)))
   })
   const r=d.dot(d)
   If(r.lessThanEqual(196),()=>{
    glow.addAssign(power.div(r.add(.25)).mul(r.div(196).oneMinus().pow2(),.45))
   })
  })
  out.addAssign(vec3(1,.56,.24).mul(glow,.32))
 })
 return out
})
