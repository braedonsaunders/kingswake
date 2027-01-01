// A helm order cannot arrive in the same tick as the signal that prompted it.
import {encounter} from './prizeFixture.mjs'
import {bearing,wrap,clamp} from '../shared/navy.js'
import {targetOf} from '../shared/seaPrizes.js'
for(const id of ['night','tongs'])for(const tactic of ['ignore','skiff','swift','brig']){
 const results=[]
 for(let i=0;i<6;i++){
  const time=(id==='night'?1480:146)+i*17
  const {s,p,e,offer,act,run,f,w}=encounter(id,{time,hull:tactic==='ignore'?'skiff':tactic,side:(i-2.5)*35,distance:145+i*21})
  // Sail beyond the starting grace period, with the usual risk of collision.
  s.grace=s.ambush=0;s.total=12000
  const hp=s.hp
  act('pursue')
  let trapped=false
  for(let j=0;j<1100&&s.hp>0&&!e.dead&&e.ruse;j++){
   const {at}=targetOf(f,e,w.w.time)
   const a=wrap(bearing(s,at)-s.yaw),op=offer()?.op
   run(1)
   if(tactic==='ignore')continue
   if(op==='snatch'||op==='unlock')act(op)
   else act('helm',{helm:clamp(a*3,-1,1),oars:1})
   if(s.snaredUntil>w.w.time)trapped=true
  }
  results.push([p.seaPrizes?.[id]?'won':s.hp?'away':'lost',Math.round((w.w.time-time)*10)/10,Math.round(s.hp/hp*100),trapped])
 }
 console.log(id,tactic,JSON.stringify(results))
}
