import {teams} from '../shared/warAnimals.js'
import {campObstacle,shelter} from '../shared/combat.js'
import {distance} from '../shared/rules.js'
import {refuge} from '../shared/encounters.js'
import {attacks,animalSpec} from '../shared/hunt.js'
import {awake} from '../shared/greatBeasts.js'
import {vehicle} from '../shared/transport.js'
import {passage} from './factions.js'
import {putAnimal} from './jobs.js'

const {cos,sin,min,atan2,abs}=Math
// An animal goes out with a particular hand on the existing watch. Changing
// garrisons can leave the post without anyone who knows the animal.
const watches={
 'den-mine':'charger','den-keep':'hart','den-boulder':'hound',
 'den-flint':'bull','den-quarry':'claw',
 'den-stakes':'hawk','den-crag':'scout','den-depot':'saddle','den-wolfden':'pack'
}
const fit=o=>o.hp>0&&!o.surrendered&&!o.fled
export function musterTeam(game,c,s,crew,near,ground){
 const team=watches[c.id]
 if(!team||!game.hunt)return
 const {w,hunt}=game,def=teams[team],group='watch:'+c.id+':'+s.round
 const lead=crew.find(o=>!o.beast&&o.people===def.people&&(!s.driver||o.id===s.driver))
 for(let k=0;k<(def.count||1);k++)pair(k)
 function pair(k){
  const id=group+'/'+k,e=hunt.animals[id]
  if(s.cleared){
   if(def.mount&&!s.remount&&s.paws?.[k]!==0&&(e?.hp>0||s.reins)){
    const v=vehicle(++w.serial,'horse',0,e||s.reins)
    Object.assign(v,{roadside:true,name:def.name,look:{mount:def.mount,team}})
    w.vehicles[v.id]=v
    s.remount=v.id;delete s.reins
    if(e)standDown(game,e)
    for(const p of near)game.msg(def.name+' spared. Take the reins.','guard-whistle',p.id)
   }
   return
  }
  if(!lead||!fit(lead)||e||w.taken[id]>w.time||s.paws?.[k]===0||!animalSpec(def.kind)||refuge(game.world,lead))return
  const r=animalSpec(def.kind).body[0]*def.scale
  for(let i=0;i<16;i++){
   const a=i*2.4+k*2.09,d=2.2+i*.18+k*.48,q=ground(game,lead.x+d*sin(a),lead.z+d*cos(a))
   if(!q||abs(q.y-lead.y)>.7||refuge(game.world,q)||near.some(p=>distance(p,q)<5)||crew.some(o=>distance(o,q)<1+r))continue
   s.driver=lead.id
   if(def.mount)s.reins={...q,yaw:-lead.angle}
   const h={id:group,kind:def.kind,x:c.x,z:c.z,seed:lead.id,post:c.id,driver:lead.id,r:c.radius+28}
   if(def.air)q.y+=7
   putAnimal(game.world,h,q,k,{team,...def.air&&{phase:'fly'},hp:s.paws?.[k]??def.hp,maxHp:def.hp,name:def.name,scale:def.scale,yaw:-lead.angle,next:w.time+1.5})
   return
  }
 }
}
function standDown(game,e){
 const {w,hunt}=game
 delete w.tracks[e.id];delete hunt.animals[e.id];hunt.herds.delete(e.id)
}
export function hurtTeam(game,e,p){
 const {w,hunt}=game,h=hunt.herds.get(e.id),s=w.encounters[h.post]
 ;(s.paws??=[])[e.index]=e.hp
 if(!e.hp)delete s.reins
 const lead=w.enemies.find(o=>o.id===h.driver)
 if(lead&&fit(lead)&&!passage(game.world,p,lead.faction)&&!refuge(game.world,p))
  Object.assign(lead,{target:p.id,alert:w.time+9,sore:w.time+10})
}
export function blocked(game,h,q){
 return distance(h,q)>h.r||refuge(game.world,q)||campObstacle(game.w,q,game.t)
}
export function escort(game,e,players,refs,pack,{stride,press,strike,calm}){
 const {w,hunt}=game,now=w.time,h=hunt.herds.get(e.id),s=w.encounters[h.post]
 e.speed=0
 if(!s||s.retired||s.cleared||!players.some(p=>distance(p,h)<155)||refuge(game.world,e)){
  standDown(game,e);return
 }
 if(e.hp<=0){if(now>e.fell+1.4)standDown(game,e);return}
 const lead=w.enemies.find(o=>o.id===h.driver)
 if(!lead||!fit(lead)){
  calm(e)
  if(teams[e.team].mount)s.reins??={x:e.x,y:e.y,z:e.z,yaw:e.yaw}
  else if(teams[e.team].air){
   if(!e.flee)e.flee=now+3
   if(now>e.flee)return standDown(game,e)
   e.y+=.87
  }else{
   if(!e.flee)e.flee=now+4
   if(now>e.flee)return standDown(game,e)
   stride(game,e,atan2(e.x-h.x,h.z-e.z),.38)
  }
  return
 }
 const p=lead.act!=='sleep'&&players.find(p=>p.id===lead.target&&distance(h,p)<h.r-2&&!(p.guards?.beasts>0)&&!awake(game.world.active.get(p.id),'beastward',now)&&!shelter(w,p)&&!refuge(game.world,p)&&!passage(game.world,p,lead.faction))
 if(e.target&&e.target!==p?.id)calm(e)
 if(e.stun>now)return
 if(teams[e.team].air)return wheel(game,e,lead,p,refs,pack,strike,calm)
 if(p){
  e.target=p.id
  return press(game,e,p,refs,pack)
 }
 const a=lead.angle+1.24+e.index*1.69+.55*sin(now*.48+e.index),d=2.35+e.index*.61
 const to={x:lead.x+d*sin(a),z:lead.z+d*cos(a)},gap=distance(e,to)
 if(gap>.67)stride(game,e,atan2(to.x-e.x,e.z-to.z),min(.37,gap*.16))
 else e.yaw=-lead.angle
}

// A fish hawk keeps its height until the handler points. At the last
// fold of the wings the line is fixed. Step out from under it.
function wheel(game,e,lead,p,refs,pack,strike,calm){
 const now=game.w.time,m=attacks.talons
 const angle=now*.81+lead.id
 const to={x:lead.x+6*sin(angle),z:lead.z+6*cos(angle)}
 to.y=Math.max(lead.y,game.t.height(to.x,to.z))+6+.77*sin(2*angle)
 if(p&&!e.wind&&now>=e.next&&distance(e,p)<13&&e.y>p.y+3&&
  !(refs.stance(game,p).pause>now)&&!pack.some(o=>o!==e&&o.wind&&o.target===p.id)&&
  !game.w.enemies.some(o=>o.wind&&o.target===p.id)&&refs.visible(game,e,p)){
  e.target=p.id;e.move='talons';e.duration=m.wind;e.launch=e.wind=now+m.wind
  e.mark={x:p.x,y:p.y+1.23,z:p.z}
 }
 let step=.86
 if(e.wind&&p){
  const left=e.launch-now
  if(left>m.lock)e.mark={x:p.x,y:p.y+1.23,z:p.z}
  if(left<=m.lock){
   Object.assign(to,e.mark)
   step=Math.hypot(to.x-e.x,to.y-e.y,to.z-e.z)/Math.max(1,left*10+1)
  }
 }
 const dx=to.x-e.x,dy=to.y-e.y,dz=to.z-e.z
 const portion=min(1,step/(Math.hypot(dx,dy,dz)||1)),x=e.x+dx*portion,z=e.z+dz*portion,y=e.y+dy*portion
 if(refuge(game.world,{x,z})||game.t.height(x,z)>y-.36||
  e.wind&&(campObstacle(game.w,{x,y,z},game.t,true)||!refs.visible(game,e,p))){
  calm(e);e.next=now+2
  return
 }
 e.yaw=atan2(dx,-dz);e.speed=Math.hypot(dx,dz)*portion*10
 e.x=x;e.y=y;e.z=z
 if(e.wind&&now+.0001>=e.launch)strike(game,e,p,refs)
}
