import {crew,band,lady,purser,floorY,dancers} from './steamLife.js'
import {spot,whereabouts} from './steamFear.js'
// Two deckhands, two distinct posts. Keep the job for dialogue and the
// individual key for the muster, even while one is relieving the captain.
export function muster(id){
 return [
  ['captain','captain',crew.captain,'wheel'],
  ['steward','cook',crew.steward,'browse'],
  ['aunt','crone',crew.aunt,'sit'],
  ['gambler','merchant',crew.gambler,'dine'],
  ['fiddler','rover',crew.fiddler,'fiddle','fiddle'],
  ['player','sailor',{...band[1],l:1},'lute','lute'],
  ['purser',lady(id)?'maid':'clerk',null,'tally'],
  ['hand','sailor',{x:4.5,z:-5.3,l:0,a:-Math.PI/2},'idle'],
  ['hand','deckhand',{x:-1.9,z:-15.6,l:0,a:2.4},'mend']
 ].map(([role,as,at,clip,prop],i)=>({role,key:i===8?'hand2':role,as,at,clip,prop}))
}
export function relief(b,key,t){
 if(!(b?.relief<=t))return false
 return key===(b.lost?.includes('hand')?'hand2':'hand')
}
export function station(id,m,b,t){
 if(m.role==='purser')return {...purser(id,b?.fear&&!b.fear.end?b.fear.at:t),l:0}
 if(b?.drive?.pilot&&(m.role==='captain'||relief(b,m.key,t)))return {...crew.captain,x:-1.02,z:-8.35,a:-.36}
 return relief(b,m.key,t)?crew.captain:m.at
}
export function passengerAt(id,p,b,time){
 if(p.dance==null)return whereabouts(id,p,b?.fear,time)||spot(p.place)
 const [x,z]=dancers[p.dance],u=time*.55+p.dance*1.6
 return {x:x+.35*Math.sin(u),z:z+.3*Math.cos(u*1.3),y:floorY[1],a:u*.8}
}
