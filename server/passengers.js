import {muster,passengerAt,station} from '../shared/steamCrew.js'
import {spot} from '../shared/steamFear.js'
import {toWorld} from '../shared/steamDeck.js'
import {ships} from '../shared/steamers.js'
import {roster,DAY} from '../shared/steamLife.js'
import {hourOf} from '../shared/attend.js'
import {alarm,poseOf} from './steamers.js'

const {hypot}=Math
export function passengers(world,q,reach=155){
 const {time,province:v}=world.w,out=[],hour=hourOf(time),onId=q.deck&&!q.deck.hull?q.deck.id:null
 for(const ship of ships){
  const id=ship.id
  if(v.damageAtSea?.['s'+id]?.sunk!=null)continue
  const s=poseOf(world,id)
  if(id!==onId&&hypot(s.x-q.x,s.z-q.z)>reach)continue
  const b=v.steam?.[id],loud=b?.alarm?.until>time
  function add(token,as,seed,at){
   if(b?.lost?.includes(token)||!at)return
   const {x,z,y,a}=at
   out.push({...toWorld(s,x,z),y,as,seed,angle:a-s.yaw,token,deck:{id,x,z,y},key:'steam.'+id+'.'+token})
  }
  for(const [i,m] of muster(id).entries()){
   if((m.role==='fiddler'||m.role==='player')&&(hour<430||hour>1560))continue
   const at=spot(station(id,m,b,time))
   add(m.key,m.as,s.ship.n*61+11+i*17,at)
  }
  for(const p of roster(id,s,time,{loud}))add(p.i+'/'+p.key,p.as,p.seed,passengerAt(id,p,b,time))
 }
 return out
}
export function struckAboard(world,p,t,down){
 const id=t.deck.id,{w}=world
 alarm(world,p,id,'assault')
 if(!down)return
 const b=w.province.steam[id]
 ;(b.lost??=[]).push(t.token)
 b.relieveBy=w.time+DAY;b.leftPort=poseOf(world,id).port||null
 if(t.token==='captain'){
  b.relief=w.time+60
  b.until=Math.max(b.wheel||0,b.relief)
  world.msg('The captain is down. A deckhand will take the wheel in 60 seconds.','toll',p.id)
 }
}
