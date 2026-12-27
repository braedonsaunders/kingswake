import * as T from 'three'
import {size} from '../shared/rules.js'

// Distance from a standing trunk to a building in each cardinal direction.
// Trim only the branches facing a structure. Trunks, axe targets, roots and
// the entire far side of the tree stay in place. Recompute when plots change.
export function canopyLimits(n,plots){
 let limits
 if(plots)for(const b of plots){
  const dx=b.x-n.x,dz=b.z-n.z
  if(Math.abs(dx)>15||Math.abs(dz)>15)continue
  const [width,depth]=size(b)
  const x=Math.abs(dx)-.5*width,z=Math.abs(dz)-.5*depth
  const gap=Math.max(x,z)
  if(gap>7||gap<=0)continue
  const index=x>z?(dx>0?0:2):(dz>0?1:3)
  limits??=[16,16,16,16]
  limits[index]=Math.min(limits[index],Math.max(.13,gap-.24))
 }
 return limits
}
export function canopyBuffer(geometry,count){
 const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
 a.setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('branchRoom',a)
 return a
}
export function trimTree(a,index,v){
 const i=index*4
 if(!v&&a.array[i]===0)return
 if(v)a.array.set(v,i)
 else a.array.fill(0,i,i+4)
 a.needsUpdate=true
}

// Compress the tips progressively rather than shearing off a flat face.
// Run after wind displacement in both the colour and shadow passes.
export const pruning=/* glsl */`
 attribute vec4 branchRoom;
 vec2 prune(vec2 offset){
  if(branchRoom.x==0.)return vec2(0.);
  vec2 room=mix(branchRoom.zw,branchRoom.xy,step(vec2(0.),offset));
  vec2 excess=max(abs(offset)-.48*room,0.);
  return -sign(offset)*excess*excess/(.52*room+excess);
 }
`
