import {kitAction} from './kit.js'
import {dealBelow,atTable} from './cards.js'
import {guardDoor} from './doorways.js'
import {reverse,doorTime} from '../shared/swing.js'
import {hullPlan} from '../shared/hullDeck.js'
import {crewDeck} from '../shared/crewDeck.js'
import {belowActivities,cabinOf,cabinUse,nearKeepsake,shipLocal,ladderSide} from '../shared/cabins.js'
import {deckhand} from './stations.js'
import {helmsman,hands} from './mates.js'

export function cabinAction(world,p,{op,place}){
 const s=p.ship,{w}=world,no=text=>world.msg(text,'',p.id)
 if(!s||s.lost||s.board||p.hp<=0||p.fishing||p.resting||s.eta||s.pilotage)return
 if(op==='walk'){
  if(!s.active||helmsman(world,s)!==p.id||p.travel)return
  Object.assign(s,{wheel:-1,asked:0,oars:0,turn:0,rudder:0,passage:false,pilot:false})
  const q=deckhand(world,p),wheel=crewDeck(s.hull).posts.find(o=>o.job==='wheel')
  const z=Math.min(hullPlan(s.hull).half-.52,wheel.z+1.08)
  Object.assign(q,{x:wheel.at.x,y:wheel.at.y,z,level:1,yaw:Math.atan2(wheel.x-wheel.at.x,z-wheel.z)})
  return
 }
 if(op==='climb'){
  const side=ladderSide(s,p.travel)
  if(!side)return
  const deck=hullPlan(s.hull),at=shipLocal(s,{...p.travel,aboard:true})
  const cost=b=>Math.hypot(b.x-at.x,b.z-at.z)
  const point=deck.spots.reduce((best,b)=>cost(b)<cost(best)?b:best)
  p.travel=null;p.atYard=false;p.district=''
  const q=deckhand(world,p)
  if(q)Object.assign(q,{...point,yaw:0})
  return world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,sailed:s})
 }
 const local=o=>o.travel?shipLocal(s,o.travel):deckhand(world,o)
 const q=local(p)
 if(op==='keepsake'){
  const now=doorTime()
  if(nearKeepsake(s,q)&&!(now-s.keepsakeAt<3600))s.keepsakeAt=now
  return
 }
 if(!q)return
 if(op==='sleep'||op==='deal'||op==='stew'){
  if(!belowActivities(s,q).some(o=>o.op===op&&o.place===place))return no('Move closer and face it.')
  if(atTable(world,p))return
  if(hands(world,s).some(o=>o!==p&&local(o)?.place===place))return no('Someone is using that.')
  if(op==='deal'){
   q.place=place
   return dealBelow(world,p,q)
  }
  if(op==='stew'){
   if(q.serving>w.time)return
   const n=p.goods.stew||0
   kitAction(world,p,{type:'pack',kind:'stew'})
   if(p.goods.stew>n){q.place=place;q.serving=w.time+3}
   return
  }
 }else if(op!==cabinUse(s,q))return no('Move closer and face it.')
 if(op==='open'||op==='close'){
  const c=cabinOf(s.hull)
  const occupied=()=>hands(world,s).some(o=>{
   const at=!o.soar&&local(o)
   return at&&Math.abs(at.x-c.x)<c.w&&Math.abs(at.z-c.z)<.34&&at.y<c.sill+.16
  })
  if(op==='close'&&occupied())return no('Step clear of the doorway first.')
  s.cabinMotion=reverse(s.cabinOpen,s.cabinMotion)
  s.cabinOpen=op==='open'
  if(!s.cabinOpen){
   const motion=s.cabinMotion
   guardDoor(world,motion,reopen=>{
    if(s.cabinMotion!==motion)return true
    if(occupied()){s.cabinMotion=reopen();s.cabinOpen=true;return true}
   })
  }
  world.msg(s.cabinOpen?'Cabin open':'Cabin closed','',p.id)
 }
 if(op!=='bunk'&&op!=='sleep')return
 if(s.active&&!s.anchor&&helmsman(world,s)==null)Object.assign(s,{anchor:true,sail:0,speed:0,sway:0,turn:0})
 return sleepAboard(world,p,op==='sleep'?()=>{q.place=place}:null)
}
export function sleepAboard(world,p,placeBunk){
 const {w}=world,s=p.ship,no=text=>world.msg(text,'',p.id)
 if(s.fire||w.fleet.enemies.some(e=>e.hp>0&&Math.hypot(e.x-s.x,e.z-s.z)<420))return no('Wait until the ship is safe.')
 const left=((34-w.time)%2400+2400)%2400
 if(left<120)return no('It is nearly morning.')
 placeBunk?.()
 const id='ship:'+s.id;p.resting=id
 const awake=[...world.active.values()].filter(o=>!o.resting&&!world.still?.has(o.id))
 if(awake.length)return world.msg(p.name+' is asleep aboard '+s.name+'. Time will advance when everyone sleeps.','')
 world.rest={till:w.time+left,hold:id}
 world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:id})
}
