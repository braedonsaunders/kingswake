import {warren,cleared} from '../shared/sluice.js'
import {hulls,range,clamp,wrap,bearing} from '../shared/navy.js'
import {floatable} from '../shared/flotilla.js'
import {bearingIce} from '../shared/ice.js'
import {helmsman} from './mates.js'
import {hasFlag} from '../shared/colours.js'

const calls=new WeakMap(),h=hulls.mackinaw
function hail(world,p,s,d,pass){
 const now=world.w.time
 let call=calls.get(p)
 if(!call||now-call.at>75||now<call.at)calls.set(p,call={next:0,line:0})
 call.at=now
 if(now<call.next)return
 const line=pass?'pass':d<105||call.line>=2?!s||hulls[s.hull].tier<3?'small':hasFlag(p,'elf')?'hoist':'bare':call.line?'reason':'west'
 if(call.last===line&&now<call.next+22)return
 world.msg('Elven pilot · '+warren.voice[line],'bell',p.id)
 call.next=now+6;call.last=line;call.line++
}

// The same relief moves for every witness. Only the four bearings and
// positions go over the wire. The ships and their hands use the yard roster.
export function watchBay(world,dt){
 const {atlas,w,active}=world,f=w.fleet
 let boats,near=false
 for(const p of active.values()){
  const q=p.travel||p.ship
  if(!q||Math.abs(q.x-warren.x)>780||q.z<1000||q.z>3900)continue
  near=true
  if(p.travel?!q.row||q.seat:!q.active||q.lift||p.mate)continue
  const s=p.travel?null:q,d=warren.x-q.x
  if(d<0||d>385||q.z<1480||q.z>3420)continue
  const pilot=s&&active.get(helmsman(world,s))||p
  const pass=cleared(pilot,s,s&&hulls[s.hull].tier)
  if(!pass||!pilot.jobs?.warren&&d<170)hail(world,pilot,s,d,pass)
  if(!pass)(boats??=[]).push(q)
 }
 if(!near){delete f.warren;return}
 const crew=f.warren??=warren.stations.map(([x,z])=>({x,z,yaw:-Math.PI/2,speed:0}))
 for(let i=0;i<crew.length;i++){
  const s=crew[i],[x,z]=warren.stations[i]
  if(bearingIce(atlas,x,z)){s.x=x;s.z=z;s.speed=0;continue}
  let mark=null,best=220
  if(boats&&x<warren.x)for(const b of boats){
   const d=range(s,b)
   if(d<best&&Math.abs(b.z-z)<90&&Math.abs(b.x-x)<245){best=d;mark=b}
  }
  const to=mark?{x:Math.min(x+13,mark.x+12),z:mark.z+(mark.z>z?-13:13)}:{x,z}
  const d=range(s,to),delta=wrap(bearing(s,to)-s.yaw)
  if(d<2){s.speed=0;continue}
  s.yaw=wrap(s.yaw+clamp(delta,-.056,.056))
  s.speed=clamp(Math.min(9,d*.43)*Math.cos(delta),0,s.speed+.18)
  if(!s.speed)continue
  const q={x:s.x+Math.sin(s.yaw)*s.speed*dt,z:s.z-Math.cos(s.yaw)*s.speed*dt,yaw:s.yaw}
  if(q.x>warren.x-15&&x<warren.x||mark&&best<14&&range(q,mark)<best||!floatable(atlas,q,h)||bearingIce(atlas,q.x,q.z)){s.speed=0;continue}
  s.x=q.x;s.z=q.z
 }
}
