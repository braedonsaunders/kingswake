import {giveTrophies} from './workshop.js'
import {sheltered} from './tideWork.js'
import {cords,dens,stems,threaded,procession} from '../shared/greatBeasts.js'
import {will} from '../shared/will.js'
import {posture} from '../shared/posture.js'
import {distance} from '../shared/rules.js'
import {isWeapon,isThrown} from '../shared/weapons.js'
import {isGun} from '../shared/arms.js'
import {wounded} from './together.js'

const {sin,cos,hypot,min,max,atan2}=Math
const bearing=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const drawn=p=>isWeapon(p.tool)||isGun(p.tool)||isThrown(p.tool)||p.tool==='axe'
const route=new WeakMap()
const bell=(game,at)=>game.world.emit({type:'shoreHit',sound:'bell-ship',at:{x:at.x,z:at.z,y:game.t.height(at.x,at.z)+1.5}})

// The pilgrim must pass the stones in order with empty hands. A companion
// can earn the blessing too. Only taking up arms starts a common fight.
export function pilgrims(game,e,players){
 const {world,w}=game,now=w.time
 if(e.target)return
 for(const q of players){
  const p=world.active.get(q.id)
  if(!p||world.still.has(q.id)||distance(q,dens.hollowking)>70)continue
  if(drawn(q)){
   route.delete(q)
   if(distance(q,e)<24||procession.some(s=>distance(q,s)<6))return q
   continue
  }
  if(p.gifts?.veilsight)continue
  let r=route.get(q)
  if(!r||r.king!==e){
   r={king:e,i:0};route.set(q,r)
   bell(game,procession[0])
  }
  if(r.i<3){
   if(distance(q,procession[r.i])<5.2){
    bell(game,procession[++r.i])
    if(r.i===3)game.msg('Empty your hands. Crouch before him and lower your eyes.','',q.id)
   }
  }else if(distance(e,q)<7&&q.tool==='hands'&&posture(q)===1&&q.pitch<-.43&&cos(bearing(q,e)-q.yaw)>.47){
   r.since??=now
   if(now-r.since<.85)continue
   ;(p.gifts??={}).veilsight={at:now,bowed:true}
   giveTrophies(p)
   p.blood='veilsight';p.will=will(p).max;p.untilBlood=0;e.bow=now
   bell(game,e)
   game.msg('He bows in return. Veil-Sight wakes. Tap comma to see through the veil.','',p.id)
  }else delete r.since
 }
}
function strand(q,[a,b]){
 const x=b.x-a.x,z=b.z-a.z,t=max(0,min(1,((q.x-a.x)*x+(q.z-a.z)*z)/(x*x+z*z)))
 return hypot(q.x-a.x-x*t,q.z-a.z-z*t)
}
export function cutSilk(game,p){
 const {w}=game,e=w.tracks['den:pineweaver/0']
 if(!e?.hp||distance(p,dens.pineweaver)>38)return false
 const now=w.time,blade=['sword','axe','boardingaxe','knife'].includes(p.tool)
 for(const q of game.active.values()){
  if(!(q.bound>now)||distance(p,q)>2.85)continue
  if(p!==q&&(!blade||cos(bearing(p,q)-p.yaw)<.38))continue
  if(p===q&&now<q.struggle)continue
  q.bound=q.hung=0
  wounded(e,p.id)
  game.world.emit({type:'shoreHit',sound:'draw-cut',at:{x:q.x,y:q.y+1,z:q.z}})
  return true
 }
 if(!blade)return false
 const tip={x:p.x+1.37*sin(p.yaw),z:p.z-1.37*cos(p.yaw)}
 for(let i=0;i<cords.length;i++){
  if(!threaded(w,e,i)||strand(tip,cords[i])>1.39)continue
  e.cut|=1<<i
  wounded(e,p.id)
  game.world.emit({type:'shoreHit',sound:'rope',at:{...tip,y:p.y+.26}})
  return true
 }
 return false
}
export function web(game,e,players){
 const {w}=game,now=w.time
 if(!e.burn&&w.fields?.some(f=>(f.k==='firepot'||f.silk)&&f.land<=now&&f.until>now&&distance(f,dens.pineweaver)<28)){
  e.burn=now;e.cut=(1<<cords.length)-1
  for(const q of players)if(distance(q,e)<45){q.bound=q.hung=0;game.msg('The silk goes up. Now she runs.','fall',q.id)}
 }
 for(const p of players){
  if(distance(p,dens.pineweaver)>34)continue
  if(e.burn||p.lift>.34)continue
  for(let i=0;i<cords.length;i++)if(threaded(w,e,i)&&strand(p,cords[i])<.42){p.cord=now+.26;break}
 }
}
export function quiet(e,p,game){
 return !e.burn&&!e.target&&posture(p)&&!(game.hunt.feet.get(p.id)?.pace>2.85)
}
// Height belongs to the hit body too. Come down along the last part of a
// swinging attack and stay at sword height through the recovery.
export function climb(game,e,p){
 const {w,t}=game,now=w.time
 const ground=t.height(e.x,e.z),high=e.stage===1&&e.target&&!e.burn&&!(e.open>now||e.swung+1.38>now)
 const up=high?e.move==='pendulum'&&e.wind?min(1,max(0,(e.wind-now)*1.58)):1:0
 e.y+=min(.62,max(-.86,ground+4.76*up-e.y))
 if(!up&&e.y-ground<.01)e.y=ground
 if(!high||e.wind||!p||now>=e.next-.1)return
 // Prefer a living trunk behind the target, changing sides each time.
 let best,score=Infinity
 for(const n of stems){
  if(w.felled[n.id])continue
  const d=distance(n,p),rank=Math.abs(d-11)+11*cos(bearing(p,n)-p.yaw)
  if(rank<score){best=n;score=rank}
 }
 if(!best)return
 const d=distance(best,e),a=bearing(e,best),step=min(.79,max(0,d-2.1))*(e.snared>now?.33:1)
 e.x+=sin(a)*step;e.z-=cos(a)*step;e.speed=step*10;e.yaw=bearing(e,p)
}
export function catchRoots(game,e,p,players,refs,finish,m){
 const now=game.w.time
 if(now+.0001<e.wind)return
 const silk=e.move==='shroud',near=distance(p,e.aim)<(silk?1.61:1.34)&&!p.lift
 const held=near&&!(silk&&sheltered(game,{...e,y:e.y+1},{...p,y:p.y+1}))&&!game.away?.(p)&&!refs.defend(game,p,e,m.damage,e.move)&&p.hp>0&&!p.down
 if(held){
  const friend=silk&&players.some(o=>o!==p&&distance(o,p)<28&&!(o.bound>now))
  p.bound=now+(silk?6:1.55);p.struggle=now+(silk?friend?2.5:.63:.46)
  if(silk)p.hung=now
  game.msg(silk?'Caught in silk. Strike to cut free.':'Roots. Strike to break free.','rope',p.id)
  refs.stance(game,p).pause=now+.77
 }
 e.burst={...e.aim,at:now,silk}
 delete e.aim
 finish(game,e,near)
}
// Three paths fan out of the bank. Only the real animal has collision,
// prints and a wound record. Sound the bell on the opposite side.
export function apparitions(game,e,p){
 const a=bearing(p,e),now=game.w.time,r=distance(p,e)
 e.mirrors=[]
 // The true tracks might lead down any of the three paths.
 const slot=(e.beat+1)%3
 for(let i=0;i<3;i++){
  if(i===slot)continue
  const turn=.58*(i-slot)
  const x=p.x+sin(a+turn)*r,z=p.z-cos(a+turn)*r
  e.mirrors.push({x,z,yaw:a+turn+Math.PI})
 }
 bell(game,{x:p.x-11*sin(a),z:p.z+11*cos(a)})
 e.mist=now
}
