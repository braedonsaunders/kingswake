// The taproom is always entered from +Z. Furniture, feet, voices and the
// prompt use the same local measurements. A long room serves across one
// end, leaving the whole length open. A snug is screened from the door.
const ends=new Set(['veil','elm','kiln','bell','rook'])
const snugs=new Set(['thorn','saint','salt','crown','drift','ash'])
const left=new Set(['veil','cairn','lamp','salt','rook','crown','tarn','ash','pine'])
export const roomPlan=id=>ends.has(id)?'long':snugs.has(id)?'snug':'tap'
export function taproom(id,w,ceiling,people){
 const pit=people==='orc',vault=people==='dwarf'
 const plan=pit||vault?'long':roomPlan(id),X=w/2,f=left.has(id)?-1:1
 const end=plan==='long',snug=plan==='snug'
 const bar=end?{x:f*(X-2.26),z:0,w:3.96,a:-f*Math.PI/2}:{x:f*(X/2+.361),z:-.89,w:X-1.719,a:0}
 // Leave a passage between the end of the fire and the serving rail.
 const table=pit?{x:-f*.8,z:-.48,w:Math.min(5.7,w-7.4)}:vault?{x:-f*(X-2.57),z:.32,w:X-2.4}:{x:-f*(X/2+.07),z:snug?.65:.48,w:X-(snug?3:2.36)}
 const hearth=pit?{x:table.x,z:table.z,a:0}:snug?{x:-f*(X-.86),z:-1.64,a:f*Math.PI/2}:{x:-f*(X/2+.18),z:-2.29,a:0}
 const screen=snug?{x:-f*1.19,z:-.25,w:.16,d:2.08}:null
 const settle=end&&!vault&&!pit?{x:f*(X/2-.21),z:2.42,w:X-3.36,d:.66}:null
 const behind=n=>({x:bar.x-n*Math.sin(bar.a),z:bar.z-n*Math.cos(bar.a),a:bar.a})
 const host=behind(.353),shelf=behind(1.68)
 // Both the regulars and the dog need a clear turn round the screen.
 const fireSeats=pit?[[table.x-1,1.39],[table.x+1,1.39],[table.x,1.4]]:snug?[[hearth.x+f*1.55,-1.78],[hearth.x+f*2.85,-1.78],[hearth.x+f*1.05,-1.05]]:
  [[hearth.x+1.25,-1.28],[hearth.x-1.1,-1.28],[hearth.x+.15,-.95]]
 const turn=pit?[0,1.6]:snug?[0,-2.05]:[-.25,-.9]
 return {plan,pit,vault,door:2.31,ceiling,bar,shelf,host,hearth,screen,settle,table,fireSeats,turn,
  barrels:w>11?(end?[-f]:snug?[f]:[-1,1]):[],endWall:end?f:snug?-f:0}
}
