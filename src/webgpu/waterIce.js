import {Fn,length,smoothstep,vec2,vec4,ivec2,mix,floor,select} from 'three/tsl'
import {plateSize,every,tileSize} from '../../shared/ice.js'
import {inputs} from './water.js'

// The water and the ice agree on the plate beneath each point.
export const slots=16,wide=slots*tileSize
export function iceField(u){
 const {iceTiles,icePlate,iceInto,iceLevel,iceThaw}=inputs(u,'iceTiles icePlate iceInto iceLevel iceThaw')
 const iceNode=c=>floor(iceTiles.load(c.bitAnd(ivec2(wide-1))).mul(255).add(.5))
 const iceAt=Fn(([c,f])=>{
  const cell=c.add(ivec2(f.floor()))
  const b=cell.add(30000).div(every).sub(10000)
  const t=vec2(cell.sub(b.mul(every))).add(f.fract()).div(every)
  const q=mix(mix(iceNode(b),iceNode(b.add(ivec2(1,0))),t.x),mix(iceNode(b.add(ivec2(0,1))),iceNode(b.add(ivec2(1))),t.x),t.y)
  return vec4(q.r.mul(.25).sub(32),q.g.div(500).add(.15),q.ba.div(255))
 })
 const icePlace=p=>{
  const grid=p.add(iceInto).div(plateSize)
  return [ivec2(icePlate.add(grid.floor())),grid.fract()]
 }
 const {iceCamp}=inputs(u,'iceCamp')
 const iceBelow=p=>mix(vec4(45,-1,0,1),iceAt(...icePlace(p)),smoothstep(38,48,length(p.sub(iceCamp))))
 const iceStill=q=>iceLevel.sub(q.y).sub(iceThaw.mul(.56,q.z)).add(.16).div(.14).clamp().mul(.94)
 const iceMargin=(q,loose)=>{
  const gap=q.x.sub(loose)
  return iceLevel.sub(select(gap.lessThanEqual(0),1.28,q.y.add(iceThaw.mul(.56,q.z)).max(gap.mul(-.04).add(1.09))))
 }
 return {icePlace,iceAt,iceBelow,iceStill,iceMargin}
}
