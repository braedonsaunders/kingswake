import {campPoint,fighters,shelter} from '../shared/combat.js'
import {campTask} from '../shared/campLife.js'
import {rope} from '../shared/bell.js'
import {duty,leader,sizes,takings} from '../shared/outlaws.js'
import {hideouts} from '../shared/marches.js'
import {distance,inside} from '../shared/rules.js'
import {weatherAt,DAY} from '../shared/skies.js'
import {isNight} from '../shared/talk.js'
import {posture,eyes} from '../shared/posture.js'
import {inFight,unseen} from './relief.js'
import {reserveAt} from '../shared/reserves.js'

const {sin,cos}=Math
export function notice(e,p,now,rain,clear){
 const d=distance(e,p),low=posture(p)
 if(p.gunAt>now-1.6&&d<84-24*rain)return true
 if(e.act==='sleep')return d<2.4&&!low||p.cutAt>now-.6&&d<7
 if(e.beast&&d<12||d<2||p.cutAt>now-.6&&d<11||p.moving>now-.4&&d<[9,3,1][low]*(1-.4*rain))return true
 const dot=(e.x-p.x)*sin(e.angle)+(e.z-p.z)*cos(e.angle)
 const dark=isNight(now)&&p.tool!=='lantern'
 const reach=(e.task==='lookout'?45:e.task==='cards'||e.act==='cards'?13:31)*[1,.65,.36][low]*(dark?.56:1)*(1-.36*rain)
 return d<reach&&dot>.34*d&&clear(e,p)
}
const call=(game,c,key,at)=>game.emit({type:'outlaw',camp:c.id,key,at:{x:at.x,y:at.y??game.t.height(at.x,at.z),z:at.z}})
import {armCaptain,captainRole,heavy} from '../shared/heavy.js'
function add(game,c,state,i,point){
 const {w}=game,kind=i===c.members.length?'wolf':c.members[i],a=kind==='wolf'?{hp:42,name:'Yard dog'}:fighters[kind],post=kind==='wolf'?duty({posts:[c.dog]},0,0):duty(c,i,state.round)
 const boss=i===0
 const e={...point,kind,post,id:++w.serial,wild:true,group:c.id,index:i,task:post.task,leader:boss,
  name:boss?leader(c,state.round):a.name,hp:a.hp+c.rank*4,gun:a.gun,angle:c.facing+Math.PI,
  walk:0,wind:0,next:w.time+.7,beat:(i+state.round)%3}
 if(c.size===2){
  e.squad=post.z<=-4?'vault':post.z>8?'gate':'yard'
  if(boss){
   e.command=c.kind
   e.hp+=32
   if(c.kind==='keep')e.gun='pistol'
  }
 }
 if(kind==='wolf')Object.assign(e,{beast:true,scale:.8,yaw:-e.angle})
 if(boss&&captainRole(c))armCaptain(e,captainRole(c))
 e.full=e.hp
 w.enemies.push(e)
 return e
}
// An alarm can fail for good. The runner has to get to the rope, stand
// up and pull. A survivor cannot ring on behalf of a dead runner.
export function cutRope(game,p,reach,clear,camps=hideouts){
 for(const c of camps){
  const s=game.w.encounters?.[c.id]
  if(!c.reserve||!s?.spawned||s.retired||s.silent||s.rang||s.cleared||distance(p,c)>10)continue
  const q=rope(c),d=distance(p,q)
  if(d>reach||d>.45&&((q.x-p.x)*sin(p.yaw)-(q.z-p.z)*cos(p.yaw))<d*.76)continue
  q.y=game.t.height(q.x,q.z)
  if(Math.abs(p.y-q.y)>1.55||!clear(game,p,q))continue
  s.silent=s.cut=true;s.pull=0;s.changed=game.w.time
  game.msg('Bell rope cut · No reserves','cloth',p.id)
  return true
 }
}
function alarm(game,c,state,crew,p,ops){
 if(state.silent)return
 const now=game.w.time,bell=rope(c)
 bell.y=game.t.height(bell.x,bell.z)
 if(!state.runner&&c.reserve){
  const e=crew.filter(e=>!e.beast&&!e.leader&&(!e.squad||e.target)&&!e.wind&&e.task!=='coward').sort((a,b)=>distance(b,bell)-distance(a,bell))[0]
  if(!e)return
  ops.wake?.(e,now)
  state.runner=e.id;state.ringer=e.name;call(game,c,'run',e)
 }
 if(!state.runner)return
 if(!state.rang){
  const e=crew.find(e=>e.id===state.runner)
  if(!e){call(game,c,'quiet',c);state.silent=true;state.changed=now;state.pull=0;return}
  if(e.stun>now){state.pull=0;return}
  if(distance(e,bell)>1.1){state.pull=0;ops.approach(game,e,bell,3.1);return}
  state.pull||=now+1.15
  if(now<state.pull)return
  state.rang=state.changed=now;state.ringer=e.name;state.due=now+3.5
  call(game,c,'bell',e)
  game.emit({type:'combat',kind:'alarm',at:{...bell,y:e.y+2},bell:true})
 }
 if(!state.due||now<state.due)return
 // Try different paths out of the woods. The last observer may have
 // turned since the bell. If all paths are watched, wait.
 if(now>state.rang+28){state.due=0;state.changed=now;return}
 state.due=now+1
 for(let k=0;k<24;k++){
  const a=c.facing+state.round+2.4*k,r=55+k%4*5
  const q=ops.ground(game,c.x+r*sin(a),c.z+r*cos(a))
  if(!q||!unseen(game,q)||reserveAt(q.x,q.z)||game.w.enemies.some(o=>distance(q,o)<2))continue
  const e=add(game,c,state,c.members.length-c.reserve+state.sent++,q)
  e.alert=e.sore=now+42;e.target=p.id;e.relief=now+45
  const side=Math.round(Math.atan2(q.x-c.x,q.z-c.z)*4/Math.PI)&7
  ;(state.entries??=[]).push(['N','NE','E','SE','S','SW','W','NW'][side])
  state.changed=now
  if(state.sent>=c.reserve)state.due=0
  break
 }
}
function watch(game,c,state,crew,players,ops){
 const now=game.w.time,rain=weatherAt(now,c.x,c.z).rain
 const alert=(e,p)=>{
  ops.wake?.(e,now)
  e.target=p.id;e.alert=now+9;e.sore=now+10
 }
 for(const e of crew){
  e.walk=0
  const closeEnough=p=>!e.squad||e.squad==='gate'||e.relief||distance(e,p)<(e.squad==='vault'?13:22)||state.rang&&now>state.rang+(e.squad==='vault'?14:6)
  const p=players.find(p=>e.target===p.id&&e.alert>now)||players.find(p=>closeEnough(p)&&notice(e,p,now,rain,(a,b)=>ops.sight(game,a,b,eyes(b))))
  if(!p){e.target=e.wind=0;continue}
  if(e.target!==p.id||e.alert<=now)alert(e,p)
  if(e.command&&!state.order){
   state.order=true;call(game,c,e.command,e)
  }else if(!state.hunt||state.hunt<=now)call(game,c,'seen',e)
  state.hunt=now+6;state.foe=p.id
  // A shout carries across the camp (and wakes sleepers in nearby tents).
  for(const o of crew)if(!o.target&&o.squad===e.squad&&distance(o,e)<(e.beast?16:12))alert(o,p)
 }
 const target=players.find(p=>p.id===state.foe)
 if(state.due||target&&state.hunt>now)alarm(game,c,state,crew,target||players[0],ops)
 const liveCount=crew.filter(e=>!e.beast).length
 for(const e of crew){
  if(e.beast)e.yaw=-e.angle
  if(e.stun>now||e.id===state.runner&&!state.silent&&!state.rang&&target&&state.hunt>now)continue
  const p=players.find(p=>p.id===e.target)
  if(e.relief&&distance(e,c)>c.radius+10&&e.relief>now){
   ops.approach(game,e,c,4.3);continue
  }
  if(e.task==='coward'&&(p||e.escape)){
   if(!e.escape){
    const next=hideouts.filter(o=>o!==c&&!game.w.encounters[o.id]?.cleared).sort((a,b)=>distance(a,c)-distance(b,c))[0]
    if(next){e.escape=next.id;call(game,c,'trail',e)}
   }
   const dest=hideouts.find(o=>o.id===e.escape)
   if(dest){
    e.wind=0;e.act='';e.lamp=false;e.load=false;ops.approach(game,e,dest,4.6)
    if(distance(c,e)>16&&players.some(o=>distance(o,e)<13)&&!state.trail){
     state.trail=true
     ;(game.w.encounters[dest.id]??={}).discovered=true
     game.msg('Tracks lead to '+dest.name+'  ·  Marked on the chart','page',p?.id)
    }
    if(distance(c,e)>38)e.fled=true
    if(distance(c,e)>72&&unseen(game,e))game.w.enemies=game.w.enemies.filter(o=>o!==e)
    continue
   }
  }
  if(!p){
   if(e.beast){
    const {x,z,toX,toZ}=e.post,q=e.leg?campPoint(c,toX,toZ):campPoint(c,x,z)
    if(distance(e,q)>.45)ops.approach(game,e,q,1.32)
    else{
     e.wait??=now+2.4;e.angle=c.facing+Math.PI+.56*sin(now+e.index)
     if(e.wait<now){e.leg=!e.leg;e.wait=null}
    }
    continue
   }
   if(ops.campRoutine)ops.campRoutine(game,e,c,liveCount,state.round||0)
   else{
    const {x,z,toX,toZ}=e.post,q=e.leg?campPoint(c,toX,toZ):campPoint(c,x,z)
    if(distance(e,q)>.45)ops.approach(game,e,q,1.32)
    else{
     e.wait??=now+2.4;e.angle=c.facing+Math.PI+.56*sin(now+e.index)
     if(e.wait<now){e.leg=!e.leg;e.wait=null}
    }
   }
   continue
  }
  if(e.beast){
   const d=distance(e,p)
   e.angle=Math.atan2(e.x-p.x,e.z-p.z)
   if(e.wind){
    if(now>=e.wind){
     e.wind=0;e.swung=now;e.next=now+1.7
     if(d<1.67&&ops.sight(game,e,p,.9))ops.defend(game,p,e,10,'knife')
    }
   }else if(d>1.34)ops.approach(game,e,p,5)
   else if(now>e.next){e.move='knife';e.duration=.54;e.wind=now+.54}
   continue
  }
  if(e.wakeUntil>now){
   if(e.bunk){
    const entry=campPoint(c,e.bunk.eu,e.bunk.ev)
    if(distance(e,entry)>.4)ops.approach(game,e,entry,1.6)
   }
   continue
  }
  if(e.act){e.act='';e.bunk=null}
  e.lamp=false;e.load=false
  if(!e.command&&e.gun&&e.swung>now-2.4&&e.move==='shot'&&!e.wind&&distance(p,e)>5){
   if(e.movingFrom!==e.swung){
    const posts=c.posts.filter(o=>o[4]==='cover')
    const points=posts.map(o=>campPoint(c,...o)).filter(q=>distance(q,e)>2)
    e.movingFrom=e.swung
    e.cover=points[(e.beat+e.index)%points.length]||campPoint(c,e.x<c.x?4:-4,-3)
   }
   const q=e.cover
   ops.approach(game,e,q,3.3);continue
  }
  ops.fight(game,e,c,players)
 }
}
export function occupy(game,c,players,ops){
 const {w}=game,now=w.time,s=w.encounters[c.id]??={}
 if(s.retired)return
 const near=players.filter(p=>distance(p,c)<150&&!p.deck)
 if(s.cleared&&s.back<=now&&!near.length&&![...game.world.active.values()].some(p=>distance(p.travel||p.ship,c)<195)){
  w.enemies=w.enemies.filter(e=>e.group!==c.id)
  w.encounters[c.id]={discovered:true,round:s.round+1}
  return
 }
 if(!near.length){
  if(s.hunt){s.hunt=0;s.pull=0;for(const e of w.enemies)if(e.group===c.id)e.target=e.wind=e.walk=0}
  return
 }
 const q=near.reduce((a,b)=>distance(a,c)<distance(b,c)?a:b),range=distance(q,c)
 if(w.builds.some(b=>b.done&&inside(b,c,c.radius))){
  s.retired=true;w.enemies=w.enemies.filter(e=>e.group!==c.id);return
 }
 if(!s.discovered&&range<54){s.discovered=true;game.msg(c.name+'  ·  '+sizes[c.size],'toll',q.id)}
 s.round??=0
 const role=captainRole(c)
 if(role&&!s.warned&&!s.cleared&&range<62){
  s.warned=true
  game.msg('Dangerous · '+leader(c,s.round)+' · '+heavy[role].title+' · '+c.members.length+' fighters. '+heavy[role].answer,'toll',q.id)
 }
 if(!s.spawned){
  if(s.retry>now)return
  const joining=inFight(game,c),spots=[],activeCount=c.members.length-c.reserve
  for(let i=0;i<activeCount;i++){
   const post=duty(c,i,s.round)
   const squad=c.size===2?(post.z<=-4?'vault':post.z>8?'gate':'yard'):undefined
   const plan=campTask(c,i,activeCount,now,post.task,s.round,squad)
   let here,sleeping=false
   if(plan.act==='sleep'&&plan.bunk){
    const b=campPoint(c,plan.bunk.u,plan.bunk.v)
    here={x:b.x,y:game.t.height(b.x,b.z),z:b.z}
    sleeping=true
   }else{
    const at=campPoint(c,post.x,post.z)
    here=ops.ground(game,at.x,at.z)
    // If a player stands right on a road-side lookout post (e.g. Split Log Toll), step back inside the camp instead of stalling spawn.
    if(here&&near.some(p=>distance(p,here)<4)){
     const back=campPoint(c,post.x*.45,post.z*.45)
     const alt=ops.ground(game,back.x,back.z)||ops.place?.(game,c,i)
     if(alt&&!near.some(p=>distance(p,alt)<4))here=alt
    }
   }
   if(!here||joining&&!unseen(game,here)||near.some(p=>distance(p,here)<4)){s.retry=now+2;return}
   spots.push({here,plan,sleeping})
  }
  if(c.dog){
   const at=campPoint(c,...c.dog),here=ops.ground(game,at.x,at.z)
   if(!here||joining&&!unseen(game,here)||near.some(p=>distance(p,here)<4)){s.retry=now+2;return}
   add(game,c,s,c.members.length,here)
  }
  spots.forEach(({here,plan,sleeping},i)=>{
   const e=add(game,c,s,i,here)
   if(sleeping){e.act='sleep';e.bunk=plan.bunk;e.angle=plan.angle}
  })
  if(c.kind==='horses')s.horses=[3.4,5.8].map((u,i)=>{
   const at=campPoint(c,u,-2)
   return {...at,id:'reins-'+i,kind:'horse',find:true,v:0,turn:0,y:game.t.height(at.x,at.z),yaw:-c.facing,name:i?'Hazel':'Bracken'}
  })
  s.spawned=true;s.sent=0
 }
 const crew=w.enemies.filter(e=>e.group===c.id&&e.hp>0)
 if(!s.cleared&&!crew.some(e=>!e.fled)&&!s.due){
  s.cleared=true;s.still=now+1.3;s.back=now+(3+c.size)*DAY
  game.msg(c.name+' taken  ·  '+(c.chest?'Search the strongroom':'Search the chest by the fire'),'success',q.id)
 }
 if(s.cleared){
  for(const e of crew)if(e.fled){
   if(unseen(game,e))w.enemies=w.enemies.filter(o=>o!==e)
   else ops.approach(game,e,hideouts.find(o=>o.id===e.escape)||e,4.6)
  }
  const at=campPoint(c,...(c.chest||[-.94,.28]))
  const taker=near.find(o=>distance(o,at)<2.3&&Math.abs(o.y-game.t.height(at.x,at.z))<2)
  if(!s.looted&&now>s.still&&taker){
   game.spoils(c,taker,takings(c,s.round));s.looted=true
  }
  return
 }
 const awake=near.filter(o=>distance(o,c)<100&&!shelter(w,o))
 if(awake.length)watch(game,c,s,crew,awake,ops)
 else for(const e of crew)e.target=e.wind=e.walk=0
}
export function outlawTick(game,players,ops){
 for(const c of hideouts)occupy(game,c,players,ops)
}

const pit=hideouts.find(c=>c.kind==='quarry')

// Only an actual stop on the powder, after the ray has missed nearer
// people, walls and trees. All pellets from this shot share one blast.
export function ignite(game,p,stop,impact,defend){
 const c=pit
 if(!c||!stop||Math.abs(stop.x-c.x)>14||Math.abs(stop.z-c.z)>14)return
 const state=game.w.encounters?.[c.id]
 if(!state||state.blown||state.retired)return
 const [,u,v,w,d,h]=c.objects.find(o=>o[0]==='powder')
 const at=campPoint(c,u,v),dx=stop.x-at.x,dz=stop.z-at.z
 at.y=game.t.height(at.x,at.z)
 if(Math.abs(dx*cos(c.facing)-dz*sin(c.facing))>w/2||Math.abs(dx*sin(c.facing)+dz*cos(c.facing))>d/2||stop.y>at.y+h+.09)return
 state.blown=true
 game.emit({type:'combat',kind:'burst',at,powder:true})
 const force=e=>Math.round(155-20*Math.hypot(e.x-at.x,e.y-at.y,e.z-at.z))
 for(const e of game.w.enemies){
  if(e.group!==c.id||e.hp<=0||force(e)<=0)continue
  impact(game,e,p,force(e),'smash',{x:e.x,y:e.y+1,z:e.z},.8)
 }
 for(const q of game.active.values())if(!q.down&&q.hp>0&&force(q)>0)defend(game,q,at,force(q),'shot')
}
