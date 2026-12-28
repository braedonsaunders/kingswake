import {size,inside} from '../shared/rules.js'
import {isPier} from '../shared/works.js'
import {outpostError} from '../shared/lakeside.js'

// Only used on entering the survey or choosing a different footprint.
// The first cursor move or click always belongs to the player.
export function startingSite(s,q,town,chart,crew){
 const b={kind:s.kind,r:s.r,trestle:s.trestle,rise:s.rise},[w,d]=size(b)
 const start=Math.max(5,Math.ceil(Math.hypot(w,d)/2+2)),snap=n=>Math.round(n*2)/2
 const pier=isPier(b.kind)
 let first
 for(let r=start;r<=40;r+=r<14?2:4){
  for(const angle of [0,.32,-.32,.65,-.65,.98,-.98,1.3,-1.3]){
   b.x=snap(q.x+Math.sin(q.yaw+angle)*r)
   b.z=snap(q.z-Math.cos(q.yaw+angle)*r)
   first??={...b}
   if(inside(b,q,.4)||crew.some(p=>p.travel&&inside(b,p.travel,.4)))continue
   for(let i=0;i<(pier?4:1);i++){
    b.r=(s.r+i)&3
    if(!outpostError(town,chart,b))return b
   }
  }
 }
 return first
}
