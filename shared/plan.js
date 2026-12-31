// Small helpers for writing the plan of a place. All in the place's own frame.
const {cos,sin}=Math
// Where a point in a turned part of the plan really is.
export const from=(o,x,z,y)=>({x:o.x+cos(o.a||0)*x+sin(o.a||0)*z,z:o.z-sin(o.a||0)*x+cos(o.a||0)*z,...(y===undefined?{}:{y})})
// A room: a floor to stand on and four walls to stop you, with doors in them.
// Doors are {side:'f|b|l|r', at, w}. Also cuts ground beneath the floor so
// uphill banks and higher neighbouring plots never poke through the boards.
export function room(o){
 const {w,d,a=0,y=0,top=2.6,t=.3,doors=[]}=o,solids=[]
 for(const [side,L,at] of [['f',w,u=>[u,d/2]],['b',w,u=>[u,-d/2]],['l',d,u=>[-w/2,u]],['r',d,u=>[w/2,u]]]){
  let runs=[[-L/2,L/2]]
  for(const k of doors)if(k.side===side)runs=runs.flatMap(([p,q])=>[[p,k.at-k.w/2],[k.at+k.w/2,q]].filter(([u,v])=>v-u>.05))
  for(const [p,q] of runs){const m=at((p+q)/2),flat=side==='f'||side==='b';solids.push({...from(o,...m),a,w:flat?q-p:t,d:flat?t:q-p,y,top:y+top})}
 }
 const front=doors.some(k=>k.side==='f'),back=doors.some(k=>k.side==='b')
 const shift=front&&!back?-.45:0
 const cut={...from(o,0,shift),a,w:w+.4,d:d+(front&&!back?.6:.4),turn:[cos(a),sin(a)],dy:y-.45,mode:'cut',fall:1.35,room:true}
 return {floor:{x:o.x,z:o.z,a,w,d,y},solids,dark:{x:o.x,z:o.z,a,w,d,y0:y-.2,y1:y+top+.6},cut}
}
// Something solid standing in a turned part of the plan.
export const block=(o,x,z,w,d,top=1,y=o.y||0)=>({...from(o,x,z),a:o.a||0,w,d,y,top:y+top})
