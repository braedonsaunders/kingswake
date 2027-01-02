import {countryBerth,otherBank,stageHeight} from '../shared/countryFerries.js'
import {lotWorld} from '../shared/lotPlan.js'
import {crowns} from '../shared/purse.js'
import {escapeTime,wreck} from '../shared/marine.js'
import {pay as debit} from './goods.js'
import {boatById,whereAt} from '../shared/traffic.js'
import {boarding,fare,headOf} from '../shared/ferries.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat} from './combat.js'
import {pullUp} from './navy.js'
import {hands,aboard} from './mates.js'
import {roadThreat} from '../shared/marches.js'
const {hypot}=Math
// A seat on the packet to the town at the other end of her lane.
export function ferryAction(world,p,a){
 const {w}=world,chart=world.atlas,no=t=>world.msg(t,'',p.id),q=p.travel,s=p.ship
 if(!q||p.hp<=0||p.soar||p.flight)return
 const stage=typeof a.id==='string'&&a.id.startsWith('crossing-')
 let from,to,head
 if(stage){
  const start=countryBerth(chart,q)
  if(!start||start.key!==a.id)return no('The ferry is not running here.')
  head=otherBank(start);from=start.key;to=head.key
 }else{
  const o=boatById(chart,a.id)
  if(!o||o.k!=='packet')return
  const d=wreck(w.province,'t'+o.id);if(d?.sunk!=null)return no('This boat has sunk.')
  const at=Object.assign(whereAt(o,escapeTime(d,w.time),{}),w.province.yielding?.[o.id]);if(!boarding(at,q))return no('She has cast off')
  from=at.to;to=from===o.a?o.b:o.a;head=headOf(chart,to)
  if(!head)return no('She is full')
 }
 if(roadThreat(w,q))return no('Not with somebody after you')
 if(s?.bill&&!p.mate)return no('Your freight has to go by ship')
 if(p.gold<fare)return no('The fare is '+crowns(fare))
 debit(p,{gold:fare})
 leaveAngling(world,p);if(p.race)stopRace(world,p,'left');resetCombat(world.marches,p)
 const n=[...world.active.values()].filter(k=>k!==p&&k.travel&&hypot(k.travel.x-head.x,k.travel.z-head.z)<12).length
 let spot,y,yaw
 if(stage){
  spot=lotWorld(head,n%2?.46:-.46,4.04)
  y=stageHeight;yaw=-head.yaw
  p.district=''
 }else{
  // The crew brings your own ship round, unless somebody is still aboard her.
  const port=chart.ports.find(k=>k.id===to)
  if(port&&s&&!p.mate&&!hands(world,s).some(q=>q!==p&&aboard(q)))pullUp(world,s,port)
  const inn=head.D.world(0,-30)
  spot=head.D.world(1.2-n*.8,head.front-2.4)
  y=head.D.level(1.2-n*.8,head.front-2.4)
  yaw=Math.atan2(inn.x-spot.x,spot.z-inn.z)
  p.district=port?to:''
 }
 p.atYard=false;p.travel={...spot,y,yaw,pitch:0,steps:0,swim:false,depth:0}
 p.walkAt=w.time;p.walkCredit=1
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false,ferried:stage?{from,to,country:true}:{from,to}})
}
