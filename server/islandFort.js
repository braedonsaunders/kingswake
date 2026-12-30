import {fort,emplacements,boom,inland,across} from '../shared/islandFort.js'
import {bearing,range,loft,offset,nearest} from '../shared/navy.js'
import {canHunt,ring} from './anchorages.js'
import {day} from '../shared/traffic.js'

function defence(world){
 const w=world.w,m=w.province?.encounters?.[fort.id]
 if(!m?.retired&&!m?.cleared)return w.fleet.havens?.[fort.id]
}
export function guardBoom(world,s,list){
 if(range(s,boom)<90&&(defence(world)?.chain??0)>0)list.push(boom)
}
function damage(world,state,who,i,n){
 const w=world.w
 const left=i<0?(state.chain-=n):(state.guns[i]-=n)
 state.due??=w.time+5*day
 ring(world,fort.id)
 if(left<=0)world.msg(i<0?'The boom broke. The landing is open.':'One shore gun silenced.','hull',who)
}
export function ramBoom(world,s,force){
 const state=defence(world)
 if(state?.chain>0&&force>3&&s.id>0)damage(world,state,s.id,-1,force*3)
}
export function fortHit(world,b){
 if(Math.abs(b.x-fort.x)>65||Math.abs(b.z-fort.z)>65)return false
 const state=defence(world)
 if(!state?.guns)return false
 const u=across(b.x,b.z),v=inland(b.x,b.z)
 if(state.chain>0&&Math.abs(v+49)<1.7&&Math.abs(u+6)<38&&b.alt<1.8){
  damage(world,state,b.id,-1,b.dmg)
  return true
 }
 // Count strikes on the seaward apron of each gun before the ball goes into the beach.
 if(v<-25||v>-7||b.alt>5)return false
 const i=emplacements.findIndex(q=>Math.abs(q.u-u)<4)
 if(i<0||state.guns[i]<=0)return false
 damage(world,state,b.id,i,b.dmg)
 return true
}
export function batteries(world,players){
 const state=defence(world)
 if(!state)return
 state.chain??=60
 state.guns??=[76,76]
 const {time,fleet}=world.w
 if(!state.guns.some(hp=>hp>0))return
 const targets=players.filter(s=>range(s,fort)<305&&inland(s.x,s.z)<-19&&canHunt(world,s)&&!s.board&&!world.active.get(s.id)?.travel)
 if(!targets.length){delete state.reload;return}
 if(!state.reload){
  state.reload=[time+4,time+7]
  for(const p of world.active.values())if(!p.travel&&targets.includes(p.ship))world.msg('Fort Mortice has sighted us. Shore guns above the beach.','bell',p.id)
 }
 for(const [i,q]of emplacements.entries()){
  if(state.guns[i]<=0||state.reload[i]>time)continue
  const target=nearest(q,targets),v=115,to=offset(target,0,-target.speed*range(target,q)/v),dist=range(q,to)
  state.reload[i]=time+7
  ring(world,fort.id)
  fleet.shots.push({id:-1000000001-i,battery:true,n:++fleet.seq,bank:'deck',i:0,kind:'round',x:q.x,z:q.z,y:5,
   yaw:bearing(q,to),v,age:0,life:dist/v+.06,arc:loft('round',dist),dmg:22})
 }
}
