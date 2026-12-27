import {route,aloft,flying,spotOf,step,gone,back} from '../shared/flight.js'
import {sites} from '../shared/sites.js'
import {leaveAngling} from './angling.js'
import {tell} from './places.js'
const {hypot}=Math

// Whoever is in the basket goes where the basket goes. The only things a
// passenger can do about it are to look around, and to go to sleep.
export function takeOff(world,p,site,to){
 const {w}=world,key=site.id+'>'+to,plan=route(key),near=q=>q!==p&&q.travel&&hypot(q.travel.x-site.x,q.travel.z-site.z)<90
 if(!plan||p.flight)return false
 const crew=[...world.active.values()],same=crew.find(q=>q.flight?.key===key&&w.time-q.flight.at<4)
 const last=Math.max(...crew.map(q=>q.flight?.key.startsWith(site.id+'>')?q.flight.at:-1e9),world.flown?.get(site.id)??-1e9)
 if(!same&&w.time-last<gone+back)return 'He is not back down yet'
 // Friends standing on the barge are given time to climb in.
 const at=same?same.flight.at:Math.round((w.time+(crew.some(near)?12:1.5))*10)/10
 leaveAngling(world,p)
 p.flight={key,at,seat:crew.filter(q=>q.flight?.key===key&&q.flight.at===at).length};p.guard=p.aim=false
 ;(world.flown??=new Map()).set(site.id,at)
 Object.assign(p.travel,{...spotOf(site.id),depth:0,swim:false})
 p.district=''
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,flight:p.flight})
 return true
}
const land=(world,p,plan)=>{
 const to=spotOf(plan.to,step),site=sites.find(s=>s.id===plan.to)
 Object.assign(p.travel,to,{yaw:-(site.yaw||0),pitch:0,depth:0,swim:false});p.flight=null
 p.walkAt=world.w.time;p.walkCredit=1
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,landed:plan.to})
}
export function tickFlights(world){
 for(const p of world.active.values()){
  if(!p.flight)continue
  if(!p.travel){p.flight=null;continue}
  const plan=route(p.flight.key),t=world.w.time-p.flight.at
  if(!plan){p.flight=null;continue}
  if(t>=plan.time){land(world,p,plan);continue}
  const q=aloft(plan,t);p.travel.x=q.x;p.travel.y=q.y;p.travel.z=q.z
  // Anything seen from the air is worth a pencil mark on the chart.
  if(Math.floor(world.w.time)===Math.floor(world.w.time-.1)||q.y<60)continue
  const s=sites.find(s=>!s.secret&&s.rumour&&hypot(s.x-q.x,s.z-q.z)<Math.max(700,s.r*4)&&!p.sights.includes(s.id)&&!p.heard.includes(s.id)&&s.build!=='balloon')
  if(s){p.heard.push(s.id);tell(world,p);world.emit({type:'glimpse',only:p.id,id:s.id})}
 }
}
// Everything that a passenger may still do. Returns true when it has been dealt with.
export function flightAction(world,p,a){
 if(!p.flight)return false
 if(a.type==='flight'){
  const plan=route(p.flight.key),now=world.w.time
  // Asleep until the last bend. Nobody else in the basket is woken.
  if(a.op==='sleep'&&plan&&now-p.flight.at>4&&plan.time-(now-p.flight.at)>34)p.flight={...p.flight,at:Math.round((now-plan.time+30)*10)/10,seat:p.flight.seat}
  return true
 }
 if(a.type==='expedition'&&a.op==='move'){
  if(Number.isFinite(a.yaw)&&Number.isFinite(a.pitch))Object.assign(p.travel,{yaw:a.yaw,pitch:Math.max(-1.5,Math.min(1.5,a.pitch))})
  return true
 }
 return !['spot','tune','belt','pack'].includes(a.type)
}
