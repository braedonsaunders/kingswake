import {whereabouts} from '../shared/crewmates.js'
import {walkable} from '../shared/lakeside.js'
import {roadThreat} from '../shared/marches.js'
import {pullUp,layBy} from './navy.js'
import {stopRace} from './races.js'
import {hands,aboard,signOff} from './mates.js'

// The lake is eighty-five kilometres long. Two friends on it can always get
// back to each other, so long as neither is running from something.
const {sin,cos,PI,hypot}=Math
// Somewhere to stand next to a person, turned towards them.
export function beside(world,q){
 const home={x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:0,steps:0,swim:!!q.swim,depth:q.swim?q.depth||0:0}
 for(let i=0;i<24&&!q.swim;i++){
  const r=1.3+.45*Math.floor(i/8),b=q.yaw+PI+(i%8)*PI/4,x=q.x+r*sin(b),z=q.z-r*cos(b),spot={...home}
  if(walkable(world.atlas,spot,x,z,world.w.province)&&!spot.swim&&Math.abs(spot.y-q.y)<.7)return {...spot,yaw:Math.atan2(q.x-spot.x,spot.z-q.z)}
 }
 return home
}
export function rejoin(world,p,a){
 const o=world.active.get(a.id),now=world.w.time
 const no=text=>world.msg(text,'',p.id)
 if(!o||o===p||p.hp<=0)return
 if(p.flight)return no('Wait until the balloon is down')
 if(o.flight)return no(o.name+' is up in a balloon. Wait until they are down')
 if(p.ship.board||p.ship.hitAt&&now-p.ship.hitAt<20||p.travel&&roadThreat(world.w,p.travel))return no('Not in the middle of a fight')
 if((world.rejoined??=new Map()).get(p.id)>now)return no('You have only just arrived')
 const at=whereabouts(o),chart=world.atlas,crew=o.ship===p.ship
 if(p.mate&&!crew)signOff(world,p)
 const s=p.ship
 // A sealed cargo has to go the long way round.
 if(s.bill&&!crew&&(s.active||!at?.foot))return no('Deliver or release your cargo first')
 if(p.race)stopRace(world,p,'left')
 if(crew&&at?.ship)Object.assign(p,{travel:null,district:'',atYard:true})
 else if(at?.ship&&!at.yard){
  if(!layBy(world,s,o.ship))return no('No room beside '+o.name+' just there')
  Object.assign(p,{travel:null,district:'',atYard:false})
 }else{
  // The ship waits at the pier nearest to wherever this is.
  const near=o.travel||o.ship,port=chart.ports.reduce((b,q)=>hypot(q.x-near.x,q.z-near.z)<hypot(b.x-near.x,b.z-near.z)?q:b)
  // With friends still aboard, or this close by, she stays where she lies.
  if(!s.bill&&!p.mate&&!hands(world,s).some(q=>q!==p&&aboard(q))&&!(s.active&&at?.foot&&hypot(s.x-near.x,s.z-near.z)<600))pullUp(s,at?port:chart.ports.find(q=>q.id===s.port)||port)
  p.atYard=!!at?.yard;p.district=o.district||'';p.travel=null
  if(at?.foot)p.travel=beside(world,o.travel)
  else if(!at){world.clearSite(p);if(p.boat&&!world.t.canBoat(p.x,p.z))world.rescue(p)}
 }
 p.guard=false;world.rejoined.set(p.id,now+12)
 world.msg(p.name+' joined '+o.name,'success')
 world.emit({type:'rejoin',only:p.id,where:at?at.foot?'foot':at.yard?'yard':'sea':'home',travel:p.travel,district:p.district,atYard:p.atYard})
}
