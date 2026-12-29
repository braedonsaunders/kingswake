// The taproom is always entered from +Z. Furniture, feet, voices and the
// prompt use the same local measurements. A long room serves across one
// end, leaving the whole length open. A snug is screened from the door.
const ends=new Set(['veil','elm','kiln','bell','rook'])
const snugs=new Set(['thorn','saint','salt','crown','drift','ash'])
const left=new Set(['veil','cairn','lamp','salt','rook','crown','tarn','ash','pine'])
export const roomPlan=id=>ends.has(id)?'long':snugs.has(id)?'snug':'tap'
export function taproom(id,w,ceiling){
 const plan=roomPlan(id),X=w/2,f=left.has(id)?-1:1
 const end=plan==='long',snug=plan==='snug'
 const bar=end?{x:f*(X-2.26),z:0,w:3.96,a:-f*Math.PI/2}:{x:f*(X/2+.361),z:-.89,w:X-1.719,a:0}
 const table={x:-f*(X/2+.07),z:snug?.65:.48,w:X-(snug?3:2.36)}
 const hearth=snug?{x:-f*(X-.86),z:-1.64,a:f*Math.PI/2}:{x:-f*(X/2+.18),z:-2.29,a:0}
 const screen=snug?{x:-f*1.19,z:-.25,w:.16,d:2.08}:null
 const settle=end?{x:f*(X/2-.21),z:2.42,w:X-3.36,d:.66}:null
 const behind=n=>({x:bar.x-n*Math.sin(bar.a),z:bar.z-n*Math.cos(bar.a),a:bar.a})
 const host=behind(.353),shelf=behind(1.68)
 // Both the regulars and the dog need a clear turn round the screen.
 const fireSeats=snug?[[hearth.x+f*1.55,-1.78],[hearth.x+f*2.85,-1.78],[hearth.x+f*1.05,-1.05]]:
  [[hearth.x+1.25,-1.28],[hearth.x-1.1,-1.28],[hearth.x+.15,-.95]]
 const turn=snug?[0,-2.05]:[-.25,-.9]
 return {plan,door:2.31,ceiling,bar,shelf,host,hearth,screen,settle,table,fireSeats,turn,
  barrels:w>11?(end?[-f]:snug?[f]:[-1,1]):[],endWall:end?f:snug?-f:0}
}
