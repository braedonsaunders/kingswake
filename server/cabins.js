import {hullPlan} from '../shared/hullDeck.js'
import {offset} from '../shared/navy.js'
import {crewDeck} from '../shared/crewDeck.js'
import {dutyOf} from '../shared/stations.js'
import {cabinOf,cabinUse,shipLocal,ladderSide,jumpSide} from '../shared/cabins.js'
import {deckhand} from './stations.js'
import {helmsman,hands} from './mates.js'

export function cabinAction(world,p,{op}){
 const s=p.ship,{w}=world,no=text=>world.msg(text,'',p.id)
 if(!s||s.lost||s.board||p.hp<=0||p.fishing||p.resting||s.eta||s.pilotage)return
 if(op==='walk'){
  if(!s.active||helmsman(world,s)!==p.id||p.travel)return
  Object.assign(s,{wheel:-1,asked:0,oars:0,turn:0,rudder:0,passage:false,pilot:false,leftWheel:w.time,coast:Math.max(0,s.speed)})
  const q=deckhand(world,p),wheel=crewDeck(s.hull).posts.find(o=>o.job==='wheel')
  const z=Math.min(hullPlan(s.hull).half-.52,wheel.z+1.08)
  Object.assign(q,{x:wheel.at.x,y:wheel.at.y,z,level:1,yaw:0})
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
 if(op==='jump'){
  if(p.travel||!s.active||dutyOf(s,p.id))return
  const q=deckhand(world,p),side=jumpSide(s,q)
  if(!side)return no('Move up to the rail to jump overboard.')
  const f=cabinOf(s.hull).f,t=q.z/f.half
  const at=offset(s,side*(f.width(t)+1.22),q.z)
  if(world.atlas.height(at.x,at.z)>-.75)return no('The water is too shallow here.')
  if(helmsman(world,s)==null)Object.assign(s,{anchor:true,sail:0,speed:0,turn:0,sway:0})
  p.travel={...at,y:-.48,yaw:s.yaw-side*Math.PI/2,pitch:.2,swim:true,depth:0,steps:0}
  p.walkAt=w.time;p.walkCredit=2;p.atYard=false;p.district=''
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,overSide:q.y})
  return
 }
 const local=o=>o.travel?shipLocal(s,o.travel):deckhand(world,o)
 const q=local(p)
 if(!q||op!==cabinUse(s,q))return no('Move closer and face it.')
 if(op==='open'||op==='close'){
  const c=cabinOf(s.hull)
  if(op==='close'&&hands(world,s).some(o=>{
   const at=local(o)
   return at&&Math.abs(at.x-c.x)<c.w&&Math.abs(at.z-c.z)<.34&&at.y<c.sill+.16
  }))return no('Step clear of the doorway first.')
  s.cabinOpen=op==='open'
  world.msg(s.cabinOpen?'Cabin open':'Cabin closed','wood',p.id)
 }
 if(op!=='bunk')return
 if(s.active&&!s.anchor&&helmsman(world,s)==null)Object.assign(s,{anchor:true,sail:0,speed:0,sway:0,turn:0})
 if(s.fire||w.fleet.enemies.some(e=>e.hp>0&&Math.hypot(e.x-s.x,e.z-s.z)<420))return no('Wait until the ship is safe.')
 const left=((34-w.time)%2400+2400)%2400
 if(left<120)return no('It is nearly morning.')
 const id='ship:'+s.id;p.resting=id
 const awake=[...world.active.values()].filter(o=>!o.resting&&!world.still?.has(o.id))
 if(awake.length)return world.msg(p.name+' is asleep aboard '+s.name+'. Time will advance when everyone sleeps.','')
 world.rest={till:w.time+left,hold:id}
 world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:id})
}
