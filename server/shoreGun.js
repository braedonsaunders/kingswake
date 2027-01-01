import {crowns} from '../shared/purse.js'
import {store,pay} from './goods.js'
import {whereIs} from '../shared/holds.js'
import {boardable,loft,range,bearing,offset} from '../shared/navy.js'
import {absent,workerKey} from '../shared/citizens.js'
import {boatAt} from '../shared/getaway.js'

export function enlist(world,p,c,q,b){
 if(b?.kind!=='shoreGun'||q.militia)return true
 if(!pay(store(world.w,c.h),{gold:6})){
  world.msg('Hiring a gunner costs '+crowns(6)+' from the town store.','',p.id)
  return false
 }
 q.militia=true
 return true
}
// The shore battery uses the same ballistic shots as ships. A gunner must
// actually reach the platform. A second gunner shortens the reload.
export function fireBattery(world,c){
 const {w,atlas}=world,{d,h}=c,{fleet:f,time}=w
 if(world.alone)return
 const boat=d.boat&&!d.boat.sunk&&time>d.boat.at&&(d.boat.out?d.boat.got&&d.boat.out.v:d.boat.k==='raid'&&!d.boat.ok&&c.call?.st==='sail'&&!c.call.retire)?d.boat:null
 if(!boat&&!f?.enemies?.length)return
 for(const b of c.near()){
  if(!b.done||b.kind!=='shoreGun'||b.reload>time)continue
  const hands=d.folk.filter(q=>q.j===b.id&&q.militia&&q.a==='gaze'&&!q.held&&!absent(w,workerKey(h.id,q.id))&&range(b,whereIs(q,time))<2.9)
  if(!hands.length)continue
  const v=124
  let to
  if(boat)to=boatAt(boat,time+range(b,boatAt(boat,time))/v)
  else{
   const e=f.enemies.filter(e=>e.hp>0&&!e.struck&&!e.lock&&!boardable(e)&&(e.pie===undefined||e.roused)).sort((a,z)=>range(a,b)-range(z,b))[0]
   if(!e)continue
   to=offset(e,0,-e.speed*range(b,e)/v)
  }
  const dist=range(b,to)
  if(dist>330||dist<9)continue
  let clear=true
  for(let i=2;i<dist;i+=3)if(atlas.height(b.x+(to.x-b.x)*i/dist,b.z+(to.z-b.z)*i/dist)>b.y+1){clear=false;break}
  if(!clear)continue
  b.reload=time+(hands.length>1?5:9)
  f.shots.push({id:1000000000+b.id,battery:b.id,n:++f.seq,bank:'deck',i:0,kind:'round',x:b.x,z:b.z,y:b.y+1.36,
   yaw:bearing(b,to),v,age:0,life:dist/v+.06,arc:loft('round',dist),dmg:28})
 }
}
