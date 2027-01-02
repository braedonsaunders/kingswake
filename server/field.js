import {lotAt} from '../shared/lots.js'
import {lotBase,lotPlan} from '../shared/lotPlan.js'
import {lotFloor} from '../shared/lotRules.js'
import {lotShop} from '../shared/lotShops.js'
import {books} from './shops.js'
import {reportCrime} from './reputation.js'
import {spellBystander} from './magic.js'
import {retrace} from './borrowedStep.js'
import {powerAt} from '../shared/ladder.js'
import {lineHit} from './deep.js'
import {boatTrace,damageBoat} from './marine.js'
// Small objects left on shore. The server owns the flight, landing place,
// time of impact and right to recover each one. A trap holds one catch.
import {distance,structureCollision} from '../shared/rules.js'
import {throwVelocity,trapSite,trap,thrown} from '../shared/weapons.js'
import {arc,shelter} from '../shared/combat.js'
import {herds,roam,awake,habitat,roomForAnimal} from '../shared/wildlife.js'
import {isNight} from '../shared/talk.js'
import {butcher} from '../shared/hunt.js'
import {pay,reward} from './goods.js'
import {holdTool} from '../shared/kit.js'
import {DAY} from '../shared/holds.js'

const {abs,hypot,max,min}=Math
const catches={snare:['fox','hare','raccoon'],deadfall:['deer','wolf','bear']}
const portable=k=>k==='throwknife'||k==='spear'
const point=o=>({x:o.x,y:o.y,z:o.z})
const dry=(a,q)=>!q.deck&&!q.row&&!q.aboard&&!q.swim&&a.t.height(q.x,q.z)>.02
export function obscured(game,a,b){
 const {time,fields}=game.w
 if(!fields?.length)return false
 const x=b.x-a.x,z=b.z-a.z
 for(const f of fields){
  if(f.k!=='smokepot'||time<f.land||time>=f.until)continue
  if(f.mist&&(a.den==='sedgemaw'||b.den==='sedgemaw'||hypot(x,z)<3.8))continue
  const t=max(0,min(1,((f.x-a.x)*x+(f.z-a.z)*z)/(x*x+z*z||1)))
  if(abs(f.y-a.y-(b.y-a.y)*t)<3.5&&hypot(f.x-a.x-x*t,f.z-a.z-z*t)<(f.mist||3.8))return true
 }
 return false
}
export function onFire(game,at,id,conjured=false){
 const w=game.w
 if(!w.fields)w.fields=[]
 if(w.fields.length<300)w.fields.push({...point(at),id:++w.serial,by:id,conjured,k:'firepot',land:w.time,until:w.time+6})
}
// A projectile stops at the storey it struck. Never drop a fire through
// the floor onto a player or a counter downstairs.
export function landingHeight(game,q){
 return max(game.t.height(q.x,q.z),lotFloor(game.t,q.x,q.z,q.y))
}
function propertyHit(game,p,f,blast){
 const lot=lotAt(f.x,f.z,.25)
 if(!lot||!p)return
 const h=f.y-lotBase(game.t,lot)
 if(h< -1||h>lot.floors*lotPlan(lot).h+.3)return
 const s=lotShop(lot)
 if(s){
  const book=books(game.world.w,s),until=game.w.time+(blast?600:300)
  if(!(book.until>=until))book.until=book.fireUntil=until
 }
 reportCrime(game.world,p,{...f,people:lot.people},'vandalism',blast?9:5)
}
function grounded(game,p,q){
 const y=game.t.height(q.x,q.z)
 if(y<.01||abs(y-p.y)>1.45||!roomForAnimal(game.w.builds,q.x,q.z))return false
 return !game.w.builds.some(b=>b.done&&structureCollision(b,{...q,y},.15))
}
export function placeField(game,p,k,{obstacle,opponents,intercept}){
 const {w}=game,now=w.time,world=game.world,hero=world.active.get(p.id)
 const fail=t=>game.msg(t,'',p.id),kit=trap(k)
 if(!dry(game,p))return fail('Stand on dry ground first.')
 if(!hero||!(k==='spear'?p.gear.spear:p.goods[k]))return fail('You have none left.')
 const fields=w.fields??=[]
 if(fields.length>=260||fields.filter(f=>f.by===p.id).length>=32)return fail('Pick up one of your items first.')
 let at,from,v,target,flight=0
 if(kit){
  at=trapSite(p);at.y=game.t.height(at.x,at.z)
  if(lotAt(at.x,at.z,.5)||!grounded(game,p,at)||obstacle(game,{...point(p),y:p.y+1.3},{...at,y:at.y+.28})||
   fields.some(f=>distance(at,f)<1.4)||shelter(w,at))return fail('Set the trap on clear ground away from houses.')
 }else{
  from={...point(p),y:p.y+1.48};v=throwVelocity(k,p.yaw,p.pitch)
  const targets=opponents(game,p).filter(e=>e.hp>0&&!e.contact&&!e.deck)
  // Keep the closest contact, including banks, trunks and masonry.
  let prev=from
  for(let i=1;i<=60;i++){
   flight=i*.05
   const next=arc(from,v,flight)
   let hit
   for(const e of targets){
    const c=intercept(prev,next,e)
    if(c&&(!hit||c.u<hit.u)){hit=c;target=e.id}
   }
   const stop=obstacle(game,prev,hit||next)
   if(stop||hit||next.y<=game.t.height(next.x,next.z)){
    if(stop)target=null
    at=point(stop||hit||next)
    break
   }
   prev=next
  }
  if(!at||game.t.height(at.x,at.z)<.05){
   if(portable(k))return fail('Aim at land so you can retrieve your weapon.')
   return fail('Aim at dry land.')
  }
  at.y=landingHeight(game,at)
 }
 const tier=k==='spear'?+p.gear.spear:0
 if(tier){delete p.gear.spear;holdTool(hero,'hands')}
 else if(!pay(hero,{[k]:1}))return
 else if(!hero.goods[k])holdTool(hero,'hands')
 const land=now+flight
 fields.push({...at,k,id:++w.serial,by:p.id,land,from,v,target,tier,start:now,
  until:land+(k==='smokepot'?10:k==='firepot'?6:k==='grenade'?.95:0)})
 game.cool.set(p.id,now+.8)
 game.emit({type:'field',kind:kit?'set':'throw',id:p.id,k,at:point(p)})
}
export function takeField(world,p,id){
 const a=world.marches,{w}=a,f=w.fields?.find(o=>o.id===id),q=p.travel
 if(!q||p.down||p.hp<=0||!f||f.by!==p.id||f.land>w.time||!f.landed||distance(f,q)>3||abs(f.y-q.y)>2||
    !portable(f.k)&&!trap(f.k)||q.deck||q.row)return
 if(!a.clearTo(q,f))return world.msg('Move closer. Something is in the way.','',p.id)
 if(f.catch){
  reward(world,p,f.catch)
  world.msg('Collected the catch. The trap is ready again.','success',p.id)
  f.catch=null;f.ready=w.time+20
  return
 }
 if(f.k==='spear')p.gear.spear=max(+p.gear.spear||0,f.tier)
 else reward(world,p,{[f.k]:1})
 w.fields.splice(w.fields.indexOf(f),1)
 world.msg((f.k==='spear'?'Hunting spear':thrown[f.k].name)+' collected.','tools',p.id)
}
// Check trails even on an empty lake, on the same clock as waking and
// sleep. A catch waits. Nobody has to come home in time.
function checkTrail(game,f,now){
 const {w,t}=game,accept=catches[f.k]
 if(!accept||f.catch||f.ready>now)return
 for(const h of herds(t,f.x,f.z,80)){
  if(!accept.includes(h.kind)||!awake(h.kind,isNight(now),game.world?.w))continue
  for(let k=0;k<h.n;k++){
   const id=h.id+'/'+k
   if(w.taken[id]>now)continue
   const e=game.hunt.animals[id],at=e||roam(t,h,k,now)
   if(distance(at,f)>(e?.flee>now||e?.target?2.2:1.8)||!habitat(t,h,at.x,at.z)||!roomForAnimal(w.builds,at.x,at.z))continue
   f.catch=butcher(h.kind)
   f.animal=h.kind
   w.taken[id]=now+DAY
   delete game.hunt.animals[id];game.hunt.herds.delete(id);delete w.tracks[id]
   game.msg('Your '+thrown[f.k].name.toLowerCase()+' caught a '+h.kind+'.','success',f.by)
   return
  }
 }
}
export function tickField(game){
 const {w}=game,now=w.time
 if(!w.fields?.length)return
 const every=Math.round(now*10)%10===0
 const targets=[...w.enemies.filter(e=>e.wild&&!e.deck),...Object.values(game.hunt.animals)]
 const strike=(e,f,n)=>{
  const p=game.active.get(f.by)
  if(e.hp<=0||!p||p.down||game.away(p)||distance(e,p)>100)return
  game.hit(e,p,n,'pierce',{...point(e),y:e.y+.76})
 }
 const emit=(kind,f)=>game.emit({type:'field',kind,k:f.k,at:point(f),id:f.by})
 for(const f of w.fields){
  if(f.k==='borrowedstep'){retrace(game,f);continue}
  if(f.spell){if(now>=f.until)f.spent=true;continue}
  if(now<f.land)continue
  const first=!f.landed
  f.landed=true
  if(f.harpoon){
   if(first)lineHit(game,targets.find(o=>o.id===f.target),f)
   emit('land',f);f.spent=true
   continue
  }
  if(portable(f.k)){
   if(first){
    const e=targets.find(o=>o.id===f.target&&distance(o,f)<1.6)
    if(e)strike(e,f,f.k==='spear'?Math.round(46*powerAt(f.tier)):32)
    emit('land',f)
   }
   continue
  }
  if(trap(f.k)){
   if(f.catch||f.ready>now)continue
   if(Math.round(now*10)%10===f.id%10||first)checkTrail(game,f,now)
   if(f.catch||f.k==='snare')continue
   const e=targets.find(o=>!o.beast&&o.hp>0&&distance(o,f)<1.25&&abs(o.y-f.y)<1.7)
   if(!e)continue
   if(f.k==='tripbell'){
    f.ready=now+12
    game.msg('An enemy crossed your alarm line.','bell-ship',f.by)
    emit('alarm',f)
   }else{
    e.stun=now+(f.k==='deadfall'?4:1.8);e.open=e.stun;e.wind=0;e.next=e.stun+.54
    strike(e,f,f.k==='deadfall'?35:22)
    f.spent=true;emit('spring',f)
   }
   continue
  }
  if(first)emit('land',f)
  if(f.k==='grenade'&&now<f.until)continue
  if(f.k==='smokepot'){if(now>=f.until)f.spent=true;continue}
  const blast=f.k==='grenade'
  if(!blast&&now>=f.until){f.spent=true;continue}
  if(f.hearth)continue
  if(!blast&&!first&&!every)continue
  if(blast){emit('burst',f);f.spent=true}
  if(game.world&&!f.conjured&&(blast||first)){
   const p=game.world.active.get(f.by)
   propertyHit(game,p,f,blast)
   const hit=boatTrace(game.world,p,f,f,blast?3:1.5)
   if(hit)damageBoat(game.world,p,{...hit,accident:true},blast?54:12,!blast)
  }
  for(const e of targets){
   if(e.hp<=0||e.contact||f.conjured&&spellBystander(game,game.active.get(f.by),e))continue
   const d=distance(e,f)
   if(d>(blast?4.8:e.beast?8:2.55)||abs(e.y-f.y)>2.8||!game.clearTo(f,e))continue
   if(!blast&&e.beast){game.frighten(e,f);continue}
   strike(e,f,blast?Math.ceil(75*(1-d/5.3)):9)
  }
 }
 w.fields=w.fields.filter(f=>!f.spent)
}
