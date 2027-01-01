import {crew,band,lady,purser,floorY,dancers} from './galleyLife.js'
import {spot,whereabouts} from './galleyFear.js'
// The drover doubles as second hand. Keep the job for dialogue and the
// individual key for the muster, even while one is relieving the master.
export function muster(id){
 return [
  ['master','sailor',crew.master,'wheel'],
  ['steward','cook',crew.steward,'browse'],
  ['aunt','crone',crew.aunt,'sit'],
  ['gambler','merchant',crew.gambler,'dine'],
  ['fiddler','rover',crew.fiddler,'fiddle','fiddle'],
  ['player','sailor',{...band[1],l:1},'lute','lute'],
  ['purser',lady(id)?'maid':'clerk',null,'tally'],
  ['hand','sailor',{x:4.5,z:-5.3,l:0,a:-Math.PI/2},'idle'],
  ['drover','docker',{x:1.55,z:-2.12,l:2,a:2.08},'idle']
 ].map(([role,as,at,clip,prop])=>({role,key:role==='drover'?'hand2':role,as,at,clip,prop}))
}
export function relief(b,key,t){
 if(!(b?.relief<=t))return false
 return key===(b.lost?.includes('hand')?'hand2':'hand')
}
export function station(id,m,b,t){
 if(m.role==='purser')return {...purser(id,b?.fear&&!b.fear.end?b.fear.at:t),l:0}
 if(b?.drive?.pilot&&(m.role==='master'||relief(b,m.key,t)))return {...crew.master,x:-1.02,z:crew.master.z+.23,a:-.36}
 return relief(b,m.key,t)?crew.master:m.at
}
export function passengerAt(id,p,b,time){
 if(p.dance==null)return whereabouts(id,p,b?.fear,time)||spot(p.place)
 const [x,z]=dancers[p.dance],u=time*.55+p.dance*1.6
 return {x:x+.35*Math.sin(u),z:z+.3*Math.cos(u*1.3),y:floorY[1],a:u*.8}
}
