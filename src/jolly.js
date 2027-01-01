import {jollyId,readyToLower,alongside} from '../shared/shipTrades.js'
import {hulls} from '../shared/navy.js'

// The helm can call the crew. Deck hands look out over either rail.
export function boatOffer(g,pos){
 const s=g.p.ship
 if(!readyToLower(s)||s.boundUntil>g.w.time)return
 if(pos){
  const h=hulls[s.hull]
  if(pos.y<h.H-.65||Math.abs(pos.z)>h.L*.41||Math.abs(Math.sin(pos.yaw))<.64||pos.x*Math.sin(pos.yaw)<0)return
 }
 const id=jollyId(s),boat=g.w.province.skiffs?.[id]
 const occupied=boat&&g.players.some(p=>p.travel?.row===id)
 if(occupied&&!alongside(s,boat))return
 const op=!boat?'lower':occupied?'joinBoat':'recover'
 const text=!boat?'Lower the jolly boat':occupied?'Join the jolly boat':'Recall the jolly boat'
 return {op,id,text,go:()=>g.report('skiff',{op,id})}
}
