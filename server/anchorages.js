import {crowns} from '../shared/purse.js'
import {challengeAt} from './encounters.js'
import {refuge} from '../shared/encounters.js'
import {chain,chainUp} from '../shared/sluice.js'
import {chest} from '../shared/islandFort.js'
import {coves,havenById,captainAt,shipmate,articles} from '../shared/anchorages.js'
import {range,nearest,specs,vessel,wrap,bearing,clamp,boardable} from '../shared/navy.js'
import {day} from '../shared/traffic.js'
import {isNight} from '../shared/talk.js'
import {byRoad,hideouts} from '../shared/marches.js'
import {campPoint,fighters} from '../shared/combat.js'
import {campTask} from '../shared/campLife.js'
import {place,outlawOps} from './combat.js'
import {checkMorale} from './outlaws.js'
import {reward,prize} from './goods.js'
import {bearingIce} from '../shared/ice.js'
import {boatless,shipless} from '../shared/start.js'

for(const c of coves)byRoad.set(c.id,c)
const mouthCamp=hideouts.find(c=>c.kind==='mouth')
const mouthHaven=mouthCamp&&{id:mouthCamp.id,name:mouthCamp.name,x:mouthCamp.x,z:mouthCamp.z,rank:2,bounty:75,hulls:['swift'],berths:[mouthCamp.sloop],names:['Red Sluice Sloop']}
const havenOf=id=>havenById.get(id)||(id===mouthHaven?.id?mouthHaven:null)
const camp=(world,c)=>world.w.province.encounters[c.id]??={}
const coast=p=>p.travel||p.ship
const watches=new WeakMap()
function arm(world,c,state,index){
 const {fleet:f,time}=world.w,round=state.round
 const hull=c.hulls[(round+index)%c.hulls.length],at=c.berths[index]
 const e=vessel(-++f.seq,at,hull)
 Object.assign(e.fit,{paint:['orc','elf','dwarf','human'][c.rank],crest:'star',deck:c.rank?'falcon':'bolt',battery:c.rank>=2?'basilisk':'saker',rig:index?'lateen':'square',frame:index?'beak':'cedar'})
 Object.assign(e,{active:true,name:index?['Second Bell','Gull','Back Pay','Little Mercy'][(index+round+c.rank)%4]:captainAt(c,round),
  haven:c.id,post:index,company:(index+c.rank+round)%5,order:'steel',watch:true,quiet:true,tactic:'At anchor'})
 if(state.colours){
  const f=world.factions[state.colours]
  e.colour=f.colour;e.raidTrim=f.trim
 }
 e.hp=specs(e).hp;e.ready.left=e.ready.right=e.ready.deck=time+6
 f.enemies.push(e)
 return e
}
function muster(world,c,state){
 const {w,marches:area}=world,v=w.province,mark=camp(world,c)
 if(mark.retired||mark.looted)return
 // A lean crew one season, a full complement of cutthroats the next.
 const members=c.fort||!state.round?c.members:state.round%2?[...c.members,'corsair']:c.members.slice(0,2)
 if(!mark.spawned){
  const start=v.enemies.length
  for(const [index,kind]of members.entries()){
   const plan=campTask(c,index,members.length,w.time,null,state.round)
   let at
   if(plan.act==='sleep'&&plan.bunk){
    const b=campPoint(c,plan.bunk.u,plan.bunk.v)
    at={x:b.x,y:area.t.height(b.x,b.z),z:b.z}
   }else at=place(area,c,index)
   if(!at){v.enemies.splice(start);return}
   const {name,hp,gun}=fighters[kind]
   const e={...at,id:++w.serial,wild:true,kind,group:c.id,index,
    people:c.fort?undefined:shipmate(c.seed+state.round,index),
    name:!index?'Lookout':!c.fort&&index===members.length-1?captainAt(c,state.round):name,hp,full:hp,gun,
    angle:plan.act==='sleep'?plan.angle:c.yaw,walk:0,wind:0,next:w.time+2,beat:0}
   if(plan.act==='sleep'){e.act='sleep';e.bunk=plan.bunk}
   v.enemies.push(e)
  }
  if(c.dog){
   const dp=campPoint(c,...c.dog),dq=outlawOps.ground(area,dp.x,dp.z)
   if(dq)v.enemies.push({...dq,id:++w.serial,wild:true,beast:true,scale:.8,kind:'wolf',group:c.id,index:c.members.length,name:'Yard dog',hp:42,full:42,angle:c.yaw,yaw:-c.yaw,walk:0,wind:0,next:w.time+2,beat:0})
  }
  mark.spawned=true
 }
 const crew=v.enemies.filter(e=>e.group===c.id&&e.hp>0)
 if(!mark.cleared)checkMorale(area,c,crew,mark,w.time)
 // Cutting the cove's bell rope silences the shore-to-ship alarm.
 if(crew.some(e=>!e.fled&&!e.surrendered&&(e.target||e.hp<(e.full||fighters[e.kind]?.hp||42)))&&!mark.fought){
  mark.fought=true
  if(!mark.cut&&!mark.silent)ring(world,c.id)
 }
 if(crew.some(e=>!e.fled&&!e.surrendered))return
 if(!mark.cleared){
  mark.cleared=true
  state.due??=w.time+3*day
  for(const p of world.active.values())if(range(coast(p),c)<90)world.msg(c.fort?'The guns are silent. Take the payroll from the black timber house.':'The camp is clear. Collect the chest beside the fire.','success',p.id)
 }
 for(const p of world.active.values())if(p.travel&&!p.down&&p.hp>0&&range(p.travel,c.fort?chest:c)<(c.fort?1.7:2.5)){
  mark.looted=true
  for(const q of world.active.values())if(!world.still.has(q.id)&&range(coast(q),c)<90){
   ;(q.tales??=[]).push('cove.'+c.id+'.'+state.round)
   reward(world,q,{gold:c.bounty,tools:2+c.rank,food:4,[(state.round%2?'cloth':'ore')]:4+c.rank})
   world.msg(c.name+' taken. '+crowns(c.bounty)+' and supplies.','haul',q.id)
  }
  break
 }
}
export function ring(world,id){
 const {w}=world,state=w.fleet.havens?.[id],c=havenOf(id)
 if(!state||state.alarm>w.time)return
 state.alarm=w.time+75
 for(const e of w.fleet.enemies)if(e.haven===id&&e.watch&&!e.lock){
  e.wake=w.time+2+e.post*2
  e.quiet=false;e.crew=Math.max(e.crew,specs(e).hands-(e.missing||0))
 }
 for(const p of world.active.values())if(range(coast(p),c)<550)world.msg(c.name+' sounded the alarm.','bell',p.id)
}
export function taken(world,e,killer){
 const {w}=world,c=havenOf(e.haven),state=w.fleet.havens[e.haven]
 state.lost[e.post]=true
 state.due??=w.time+(2+c.rank)*day
 ring(world,c.id)
 if(killer?.id>0&&!e.post){
  prize(world,killer,c.bounty)
  world.msg(e.name+' defeated. Bounty paid, '+crowns(c.bounty)+'.','success',killer.id)
 }
}
function knows(world,p,c){
 const q=coast(p),book=p.havens??={}
 if(range(q,c)<550){
  if(!book[c.id])world.msg(c.name+' marked on the chart.','toll',p.id)
  book[c.id]=true
 }
}
export function tickCoves(world){
 const {w,atlas}=world,f=w.fleet
 if(!atlas.source||!world.marches||!world.active.size)return
 const last=watches.get(world)
 if(last<=w.time&&w.time-last<.5)return
 watches.set(world,w.time)
 const people=[...world.active.values()].filter(p=>coast(p))
 for(const c of coves){
  const near=people.filter(p=>range(coast(p),c)<2300)
  const all=f.havens??={}
  let state=all[c.id]??={round:0,lost:{}}
  const mark=camp(world,c)
  if(mark.looted)state.due??=w.time+3*day
  if(state.due<=w.time&&!near.length){
   state=all[c.id]={round:state.round+1,lost:{}}
   w.province.enemies=w.province.enemies.filter(e=>e.group!==c.id)
   w.province.encounters[c.id]={}
   f.enemies=f.enemies.filter(e=>e.haven!==c.id)
  }
  if(refuge(world,c,true)||c.berths.some(b=>refuge(world,b,true))){
   w.province.enemies=w.province.enemies.filter(e=>e.group!==c.id)
   mark.spawned=false
   f.enemies=f.enemies.filter(e=>e.haven!==c.id)
   continue
  }
  if(!near.length){
   for(const e of f.enemies)if(e.haven===c.id){
    ;(state.saved??={})[e.post]={hp:e.hp,rig:e.rig,missing:e.missing||0,name:e.name,id:e.id}
   }
   f.enemies=f.enemies.filter(e=>e.haven!==c.id)
   continue
  }
  if(w.province.builds.some(b=>b.done&&range(c,b)<10)){mark.retired=true;continue}
  for(const p of near)knows(world,p,c)
  if(near.some(p=>range(coast(p),c)<350))muster(world,c,state)
  for(const i of c.berths.keys()){
   if(state.lost[i])continue
   let e=f.enemies.find(q=>q.haven===c.id&&q.post===i)
   if(!e){
    e=arm(world,c,state,i)
    if(state.saved?.[i]){Object.assign(e,state.saved[i]);delete state.saved[i]}
   }
   if(!e.watch||e.lock)continue
   if(state.alarm>w.time&&!e.wake&&!e.returned){
    e.wake=w.time+2+e.post*2;e.quiet=false
   }
   const empty=mark.cleared||isNight(w.time)
   if(!e.wake)e.crew=empty?1:Math.max(1,specs(e).hands-(e.missing||0))
   if(!empty&&!e.wake)for(const p of near){
    if(p.travel||!canHunt(world,p.ship))continue
    const d=range(e,p.ship)
    if(!c.fort&&!i&&d<312&&d>165&&!(p.hailedAt>w.time)){
     const [,line]=articles[e.company]
     world.msg(e.name+' · '+line.replace(/Strike sail.*/, 'Stay outside the lamps.”'),'toll',p.id)
     p.hailedAt=w.time+75
    }
    if(d<165&&challengeAt(world,p.ship,c.id))ring(world,c.id)
   }
   if(e.wake&&e.wake<=w.time&&!bearingIce(atlas,e.x,e.z)){
    e.watch=e.quiet=e.anchor=false;delete e.wake
   }
  }
 }
 // Armed sloop moored at Red Sluice river-mouth jetty (wakes if the palisade alarm rings).
 if(mouthHaven){
  const c=mouthHaven,near=people.filter(p=>range(coast(p),c)<2300),all=f.havens??={}
  const state=all[c.id]??={round:0,lost:{}},mark=w.province.encounters[c.id]||{}
  if(chainUp(w.province))for(const p of near)if((!p.travel||p.travel.row)&&range(coast(p),chain)<150&&!(p.chainNotice>w.time)){
   world.msg('Chain across Red Sluice. Cut the bell rope to lower it. You can sail out.','bell',p.id)
   p.chainNotice=w.time+60
  }
  if(state.due<=w.time&&!near.length){all[c.id]={round:state.round+1,lost:{}};f.enemies=f.enemies.filter(e=>e.haven!==c.id)}
  else if(!near.length){
   for(const e of f.enemies)if(e.haven===c.id)(state.saved??={})[e.post]={hp:e.hp,rig:e.rig,missing:e.missing||0,name:e.name,id:e.id}
   f.enemies=f.enemies.filter(e=>e.haven!==c.id)
  }else if(!state.lost[0]&&!w.factions?.chain?.gone){
   let e=f.enemies.find(q=>q.haven===c.id&&q.post===0)
   if(!e){e=arm(world,c,state,0);if(state.saved?.[0]){Object.assign(e,state.saved[0]);delete state.saved[0]}}
   if(e.watch&&!e.lock){
    if((mark.rang&&!mark.cut||state.alarm>w.time)&&!e.wake&&!e.returned){e.wake=w.time+2;e.quiet=false}
    const empty=mark.cleared||isNight(w.time)
    if(!e.wake)e.crew=empty?1:Math.max(1,specs(e).hands-(e.missing||0))
    if(!empty&&!e.wake&&near.some(p=>!p.travel&&canHunt(world,p.ship)&&range(e,p.ship)<165))ring(world,c.id)
    if(e.wake&&e.wake<=w.time&&!bearingIce(atlas,e.x,e.z)){e.watch=e.quiet=e.anchor=false;delete e.wake}
   }
  }
 }
 // A harbour notice names one captain and marks the way to the nearest unvisited cove.
 for(const p of people){
  const q=coast(p)
  if(shipless(p)||p.lastNotice>w.time||!atlas.ports.some(o=>range(q,o)<175))continue
  const c=nearest(q,coves.filter(o=>!p.havens?.[o.id]))
  if(!c)continue
  ;(p.havens??={})[c.id]=true;p.lastNotice=w.time+day
  world.msg(c.name+' · '+crowns(c.bounty)+' for '+captainAt(c,f.havens[c.id].round)+'. '+c.story,'toll',p.id)
 }
}
export function canHunt(world,s){
 // Losing the owner's connection does not hide a crew still under fire.
 const p=world.active.get(s.id)||world.active.get(s.wheel)
 return s.active&&s.hp>0&&p&&!refuge(world,s,true)&&!boatless(p)&&specs(s).guns>0&&!s.shroud&&!s.racing&&!(world.helms.get(s.id)?.calm>world.w.time)
}
export function watchOrders(world,e,targets,step){
 const {atlas}=world,c=havenOf(e.haven),at=c.berths[e.post],h=specs(e)
 if(e.watch||bearingIce(atlas,e.x,e.z)){
  e.speed=e.sway=e.turn=0;e.aimAt=0
  return []
 }
 if(boardable(e))return targets
 const foes=targets.filter(s=>canHunt(world,s)&&range(s,e)<365&&range(s,c)<500)
 if(foes.length&&e.hp>h.hp*.52&&range(e,c)<460)return foes
 e.aimAt=0;e.tactic='Returning to '+c.name
 const d=range(e,at)
 if(d<12){
  Object.assign(e,{watch:true,quiet:true,returned:true,wake:0,anchor:true,sail:0,canvas:0,oars:0,speed:0,sway:0,turn:0,tactic:'At anchor'})
 }else{
  const angle=wrap(bearing(e,at)-e.yaw)
  e.sail=d<55||Math.abs(angle)>1.25?0:2;e.oars=e.sail?0:1
  step(world,e,h,clamp(angle*2,-1,1))
 }
 return []
}
