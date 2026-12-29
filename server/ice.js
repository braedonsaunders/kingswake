import {bearingIce,iceClock,iceState,iceHeight} from '../shared/ice.js'
import {restFloats} from '../shared/floatplane.js'
import {dayOfYear} from '../shared/season.js'
import {district} from '../shared/streets.js'
import {plot} from '../shared/navy.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {fitsOnLand,travelSeat} from '../shared/transport.js'
import {seenBy} from './season.js'

function ashore(world,o,vehicle){
 const chart=world.atlas,land=world.w.province
 for(let r=2;r<9000;r+=Math.max(3,r*.13)){
  for(let j=0;j<48;j++){
   const a=j*Math.PI/24,x=o.x+r*Math.sin(a),z=o.z+r*Math.cos(a)
   const y=chart.height(x,z)
   if(y<.24||y>14||chart.water(x,z))continue
   const q={x,y,z,yaw:o.yaw}
   if(vehicle){
    if(Object.values(land.vehicles).some(v=>v.id!==o.id&&Math.hypot(v.x-x,v.z-z)<5.6))continue
    if(fitsOnLand(chart,land,{...o,...q},q,true))return q
   }else if(walkable(chart,q,x,z,land)&&!q.swim&&q.y>=.18)return q
  }
 }
 return district(chart.source||chart,chart.nearest(o.x,o.z)).spawn
}
export function safeThaw(world,p,joining=false,why='The ice melted. You are safely ashore.'){
 const chart=world.atlas,q=p.travel
 // Whoever is looking round from the air has left a body standing there.
 if(p.soar)return
 if(!q||p.flight||q.ride||q.swim||q.row||q.deck||q.aboard||q.rung||q.cave||q.y>.19){delete p.onIce;return}
 if(bearingIce(chart,q.x,q.z)){p.onIce=true;return}
 if(!p.onIce)return
 delete p.onIce
 if(!chart.water(q.x,q.z)||chart.height(q.x,q.z)>-.12)return
 // Walking off the edge of a cut is allowed. Return an absent player,
 // or someone still standing exactly where the spring thaw reached them.
 if(!joining&&(!p.lastFloe||Math.hypot(q.x-p.lastFloe.x,q.z-p.lastFloe.z)>.2))return
 p.travel={...ashore(world,q),steps:0,pitch:0}
 p.district=townAt(chart,p.travel.x,p.travel.z)?.port.id||''
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
 world.msg(why,'',p.id)
}
function settle(world,v){
 const chart=world.atlas
 if(v.kind==='plane')return restFloats(chart,v)
 // A driver's springs lift her a little, which is not leaving the ice.
 if(v.y<=iceHeight+(v.onIce||v.v?.5:0)&&bearingIce(chart,v.x,v.z)){v.onIce=true;if(!v.v)v.y=iceHeight;return}
 if(!v.onIce)return
 delete v.onIce
 if(!chart.water(v.x,v.z)){v.y=chart.height(v.x,v.z);return}
 Object.assign(v,ashore(world,v,true),{turn:0,v:0})
 for(const p of world.active.values())if(p.travel?.ride===v.id){
  p.travel=travelSeat(v,p.travel.passenger)
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false})
  world.emit({type:'transport',op:'back',only:p.id,id:v.id,why:'thaw',at:{x:v.x,y:v.y,z:v.z,yaw:v.yaw}})
 }
}
export const settleRide=(world,p)=>{const v=world.w.province.vehicles[p.travel?.ride];if(v)settle(world,v)}
export function checkIce(world){
 const chart=world.atlas,w=world.w,previous=iceState(chart),old=previous?.level
 const ice=iceClock(chart,w,plot),shown=[...world.active.values()].some(p=>p.preview)
 if(!ice&&!previous&&!world.checkThaw&&!shown)return
 const changed=old!==ice?.level
 if(!changed&&world.lastIce===Math.floor(w.time))return
 world.lastIce=Math.floor(w.time)
 // One more look after the last preview has ended.
 world.checkThaw=shown
 for(const v of Object.values(w.province.vehicles)){
  // A horse or a car stands on the ice that its owner sees.
  const owner=shown&&world.active.get(v.owner)
  if(owner?.preview)seenBy(world,owner,()=>settle(world,v))
  else settle(world,v)
 }
 const day=dayOfYear(w),warning=ice&&(day>=129&&day<145?'The lake is freezing. Use the open shipping channels.':day>28&&day<48?'The ice is melting. Move to shore.':'')
 for(const p of world.active.values()){
  seenBy(world,p,()=>safeThaw(world,p))
  if(p.onIce)p.lastFloe={x:p.travel.x,z:p.travel.z}
  else delete p.lastFloe
  if(p.preview)continue
  if(warning&&warning!==p.iceWarning)world.msg(warning,'',p.id)
  if(warning)p.iceWarning=warning
  else delete p.iceWarning
 }
}
