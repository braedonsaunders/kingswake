import {musterTeam} from './warAnimals.js'
import {challengeAt} from './encounters.js'
import {refuge} from '../shared/encounters.js'
import {fly} from './wingbeat.js'
import {sites,toWorld} from '../shared/sites.js'
import {distance} from '../shared/rules.js'
import {fighters,shelter} from '../shared/combat.js'

export const watches=sites.filter(s=>s.settle?.watch)
export const awake=(world,p)=>p&&p.hp>0&&!p.down&&!p.resting&&!world.still.has(p.id)&&!p.flight&&!p.soar
function welcomed(site,p){
 const {watch,race}=site.settle
 if((p.standing?.[race]??0)>=watch.standing)return true
 // A keeper can invite a walker up the white stones to their own nest.
 return watch.invite&&(p.jobs?.open?.[watch.invite]||p.jobs?.done?.[watch.invite])
}
export function sentry(w,site,at,group){
 const kind='bandit',hp=fighters[kind].hp
 const e={...at,kind,hp,full:hp,id:++w.serial,people:site.settle.race,group,name:site.name+' watch',wild:true,
  index:0,angle:site.yaw+Math.PI,walk:0,wind:0,next:w.time+.8,beat:0,calm:true}
 w.enemies.push(e)
 return e
}

// A warning belongs to its listener. A late arrival cannot take the blow
// meant for someone else, even when the first visitor turns back.
export function keepWatch(game,players,{duel,approach,move}){
 const {world,w}=game,now=w.time
 for(const s of watches){
  const group='watch:'+s.id,post=s.settle.watch
  let e=w.enemies.find(o=>o.group===group)
  const nearby=players.filter(q=>distance(s,q)<1500&&awake(world,world.active.get(q.id))&&!refuge(world,q,!!q.row))
  if(!nearby.length&&!e)continue
  const state=w.encounters[group]??={}
  if(!e){
   if(state.back>now)continue
   const at=toWorld(s,post.x,post.z)
   if(refuge(world,at))continue
   e=sentry(w,s,{...at,y:game.t.height(at.x,at.z)},group)
   e.home=at
   delete state.back
   delete state.paws
   state.driver=e.id
  }
  if(e.hp<=0){state.back=now+2400;continue}
  if(nearby.some(q=>distance(s,q)<155))musterTeam(game,s,state,[e],nearby)
  const home={...e.home,y:game.t.height(e.home.x,e.home.z)}
  if(e.flight||e.hp===e.full&&nearby.length&&!nearby.some(q=>distance(s,q)<58)&&!(e.stun>now)&&distance(e,home)<1){
   const land=!nearby.length||nearby.some(q=>distance(s,q)<48)||e.hp<e.full
   const high={...toWorld(s,0,42),y:home.y+32,radius:22}
   fly(e,land?home:high,land?'land':'circle',game.t,now)
   e.calm=true;e.wind=e.target=0;e.act=''
   if(e.flight)continue
  }
  e.walk=0
  const intruders=nearby.filter(q=>{
   const p=world.active.get(q.id)
   return awake(world,p)&&!welcomed(s,p)&&!q.deck&&!q.swim&&!shelter(w,q)&&!q.row&&distance(s,q)<post.range&&challengeAt(world,q,group,e.hp<e.full)
  })
  const warned=e.warned??={}
  for(const id in warned)if(!intruders.some(q=>String(q.id)===id))delete warned[id]
  for(const q of intruders)if(!warned[q.id]){
   warned[q.id]=now+6
   game.msg('“Below the white stones, walker. Six breaths, then we put you there.”','horn',q.id)
  }
  const victim=intruders.find(q=>q.id===e.target&&warned[q.id]<=now)||intruders.find(q=>warned[q.id]<=now)
  e.calm=!victim
  if(!victim){
   e.wind=e.target=0
   e.act=intruders.length?'warn':'sentry'
   if(distance(e,e.home)>.6)approach(game,e,e.home,2)
   else e.angle=s.yaw+Math.PI
   continue
  }
  e.act=''
  if(e.stun>now)continue
  duel(game,e,victim,{gap:distance(e,victim),same:true,chase:speed=>approach(game,e,victim,speed),shift:(x,z)=>move(game,e,x,z)})
 }
}
