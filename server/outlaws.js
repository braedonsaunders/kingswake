import {musterTeam} from './warAnimals.js'
import {crowns,plusCoin} from '../shared/purse.js'
import {bowLike} from '../shared/weapons.js'
import {shipmate} from '../shared/anchorages.js'
import {refuge} from '../shared/encounters.js'
import {challengeAt} from './encounters.js'
import {setOf} from '../shared/armour.js'
import {support,enlist,taken,passage,reoccupy,factionEvent} from './factions.js'
import {campPoint,fighters,shelter} from '../shared/combat.js'
import {campTask,coverSpots,prisonerPoint} from '../shared/campLife.js'
import {rope} from '../shared/bell.js'
import {duty,leader,sizes,takings} from '../shared/outlaws.js'
import {hideouts,marches,byRoad} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {distance,inside} from '../shared/rules.js'
import {weatherAt,DAY} from '../shared/skies.js'
import {isNight} from '../shared/talk.js'
import {posture,eyes} from '../shared/posture.js'
import {inFight,unseen} from './relief.js'
import {reserveAt} from '../shared/reserves.js'
import {armCaptain,captainRole,heavy} from '../shared/heavy.js'
import {isGun} from '../shared/arms.js'

const {sin,cos}=Math
export function notice(e,p,now,rain,clear){
 const d=distance(e,p),low=posture(p)
 if(p.gunAt>now-1.6&&d<84-24*rain)return true
 if(e.act==='sleep')return d<2.4&&!low||p.cutAt>now-.6&&d<7
 if(e.beast&&d<12||d<2||p.cutAt>now-.6&&d<11||p.moving>now-.4&&d<[9,3,1][low]*(1-.4*rain))return true
 const dot=(e.x-p.x)*sin(e.angle)+(e.z-p.z)*cos(e.angle)
 const dark=isNight(now)&&p.tool!=='lantern'
 if(dark&&low&&e.task==='lookout'&&p.worn?.head==='rangerHead'&&!(p.moving>now-.4)&&setOf(p)==='ranger')return false
 const reach=(e.task==='lookout'?45:e.task==='cards'||e.act==='cards'?13:31)*[1,.65,.36][low]*(dark?.56:1)*(1-.36*rain)
 return d<reach&&dot>.34*d&&clear(e,p)
}
const call=(game,c,key,at,more)=>game.emit({type:'outlaw',camp:c.id,key,who:typeof at.id==='number'?at.id:0,at:{x:at.x,y:at.y??game.t.height(at.x,at.z),z:at.z},...more})
function add(game,c,state,i,point){
 const {w}=game,kind=i===c.members.length?'wolf':c.members[i],a=kind==='wolf'?{hp:42,name:'Yard dog'}:fighters[kind],post=kind==='wolf'?duty({posts:[c.dog]},0,0):duty(c,i,state.round)
 const boss=i===0
 const e={...point,kind,post,id:++w.serial,wild:true,group:c.id,index:i,task:post.task,leader:boss,people:boss?undefined:shipmate(c.number+state.round,i),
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
 enlist(game.world,c,e)
 e.full=e.hp
 w.enemies.push(e)
 return e
}
// An alarm can fail for good. The runner has to get to the rope, stand
// up and pull. A survivor cannot ring on behalf of a dead runner.
export function cutRope(game,p,reach,clear,camps=[...hideouts,...marches,...coves]){
 for(const c of camps){
  const s=game.w.encounters?.[c.id]
  if(!c.bell||!s?.spawned||s.retired||s.silent||s.rang||s.cleared||distance(p,c)>14)continue
  const q=rope(c),d=distance(p,q)
  if(d>reach||d>.45&&((q.x-p.x)*sin(p.yaw)-(q.z-p.z)*cos(p.yaw))<d*.76)continue
  q.y=game.t.height(q.x,q.z)
  if(Math.abs(p.y-q.y)>1.55||!clear(game,p,q))continue
  s.silent=s.cut=true;s.pull=0;s.changed=game.w.time
  if(c.bellCaptive&&!s.freed){
   s.freed=true;s.freedAt=game.w.time
   factionEvent(game.world,p,s.garrison||c.faction,'rescue',c.id)
   game.msg('Bell rope cut · Quarry hand freed · No reserves','success',p.id)
  }else game.msg(c.berths?'Bell rope cut · Ships won’t be warned':'Bell rope cut · No reserves','cloth',p.id)
  return true
 }
}
// Untie a camp prisoner: synced across clients via w.encounters[c.id].freed.
export function freePrisoner(game,p,campId){
 const c=byRoad.get(campId)
 if(!c?.prisoner)return false
 const s=game.w.encounters?.[c.id]
 if(!s?.spawned||s.retired||s.freed)return false
 const at=prisonerPoint(c)
 if(!at||distance(p,at)>3.4)return false
 s.freed=true;s.freedAt=game.w.time;s.changed=game.w.time
 const marks=12+(c.rank||1)*6
 const real=game.world?.active?.get(p.id)
 if(real){
  factionEvent(game.world,real,s.garrison||c.faction,'rescue',c.id)
  real.gold=plusCoin(real.gold||0,marks)
  real.goods??={};real.goods.dressing=(real.goods.dressing||0)+1
 }
 call(game,c,'freed',at,{name:at.name,line:at.line})
 game.msg(at.name+' freed · +'+crowns(marks)+' and a dressing','success',p.id)
 return true
}
// When the leader falls and the fight is clearly lost, surviving rank-and-file break:
// half surrender with hands up, half flee to the woods.
export function checkMorale(game,c,crew,state,now){
 if(!crew.length||state.cleared)return
 const live=crew.filter(e=>!e.beast&&!e.fled&&!e.surrendered)
 if(!live.length)return
 const hadLeader=c.members?.includes('captain')||c.size>=1||c.fort
 const leaderAlive=live.some(e=>e.leader||e.kind==='captain'||e.danger)
 const total=c.members?.length||live.length
 const lostFight=hadLeader?(!!state.leaderDown&&!leaderAlive&&live.length<=Math.max(2,Math.floor(total/2))):((state.losses||0)>=Math.max(1,total-1)&&live.length===1&&total>=3&&live[0].hp<=(live[0].full||live[0].hp)*.65)
 if(!lostFight)return
 for(const e of live){
  if(e.leader||e.kind==='captain'||e.danger||e.moraleChecked||e.stun>now)continue
  e.moraleChecked=true
  if((e.id+(c.seed||0))%2===0){
   e.surrendered=true;e.act='surrender';e.target=0;e.wind=0;e.walk=0;e.guard=false;e.lamp=false;e.load=false
   call(game,c,'yield',e)
  }else{
   e.fled=true;e.act='';e.target=0;e.wind=0;e.guard=false;e.lamp=false;e.load=false
   call(game,c,'flee',e)
  }
 }
}
export function alarm(game,c,state,crew,p,ops){
 if(state.silent||!c.bell)return
 const now=game.w.time,bell=rope(c)
 bell.y=game.t.height(bell.x,bell.z)
 if(!state.runner&&c.reserve){
  const e=crew.filter(e=>!e.beast&&!e.leader&&!e.special&&!e.fled&&!e.surrendered&&(!e.squad||e.target)&&!e.wind&&e.task!=='coward').sort((a,b)=>distance(b,bell)-distance(a,bell))[0]
  if(!e)return
  ops.wake?.(e,now)
  state.runner=e.id;state.ringer=e.name;call(game,c,'run',e)
 }
 if(!state.runner)return
 if(!state.rang){
  const e=crew.find(e=>e.id===state.runner&&!e.fled&&!e.surrendered)
  if(!e){call(game,c,'quiet',c);state.silent=true;state.changed=now;state.pull=0;return}
  if(e.stun>now){state.pull=0;return}
  if(distance(e,bell)>1.1){state.pull=0;ops.approach(game,e,bell,3.1);return}
  state.pull||=now+1.15
  if(now<state.pull)return
  state.rang=state.changed=now;state.ringer=e.name;state.due=now+3.5
  call(game,c,'bell',e)
  game.emit({type:'combat',kind:'alarm',at:{...bell,y:e.y+2},bell:true})
 }
 // The reserve will not march into an empty yard. A routed watch
 // used to leave the fight open until the entire alarm timed out.
 if(state.due&&!crew.some(e=>e.hp>0&&!e.surrendered&&!e.fled)){
  state.due=0;state.changed=now
  return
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
  let e
  if(c.posts){
   e=add(game,c,state,c.members.length-c.reserve+state.sent++,q)
  }else{
   const kind=c.members[c.members.length-1]||'bandit',fa=fighters[kind]
   e={...q,id:++game.w.serial,wild:true,kind,group:c.id,index:c.members.length+state.sent++,name:fa.name,hp:fa.hp,full:fa.hp,gun:fa.gun,angle:c.facing+Math.PI,walk:0,wind:0,next:now+.7,beat:0}
   enlist(game.world,c,e);e.full=e.hp
   game.w.enemies.push(e)
  }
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
  if(e.fled||e.surrendered)return
  ops.wake?.(e,now)
  e.challenged=0;e.challengeUntil=0
  e.target=p.id;e.alert=now+9;e.sore=now+10
 }
 for(const e of crew){
  e.walk=0
  if(e.surrendered){e.act='surrender';e.target=e.wind=0;continue}
  if(e.fled){
   e.wind=0;e.target=0;e.act='';e.lamp=false;e.load=false
   const away={x:e.x+(e.x-c.x||1)*3,z:e.z+(e.z-c.z||1)*3}
   ops.approach(game,e,away,4.4)
   if(distance(c,e)>56&&unseen(game,e))game.w.enemies=game.w.enemies.filter(o=>o!==e)
   continue
  }
  const closeEnough=p=>!e.squad||e.squad==='gate'||e.relief||distance(e,p)<(e.squad==='vault'?13:22)||state.rang&&now>state.rang+(e.squad==='vault'?14:6)
  const p=players.find(p=>e.target===p.id&&e.alert>now)||players.find(p=>closeEnough(p)&&notice(e,p,now,rain,(a,b)=>ops.sight(game,a,b,eyes(b))))
  if(!p){
   if(e.challenged&&now>(e.challengeUntil||0)+1.5){e.challenged=0;e.challengeUntil=0;if(e.act==='warn')e.act=''}
   e.target=e.wind=0;continue
  }
  // Warning challenge before full alarm when spotted at outer range (never delaying close ambush or gunshots).
  const d=distance(e,p),loud=p.gunAt>now-1.6||p.cutAt>now-.6||d<14||e.beast||e.target===p.id||state.hunt>now
  if(!loud){
   if(e.challenged!==p.id){
    e.challenged=p.id;e.challengeUntil=now+2.8;e.act='warn'
    e.angle=Math.atan2(e.x-p.x,e.z-p.z)
    call(game,c,c.kind==='keep'&&!state.silent&&!state.rang?'rope':'challenge',e)
    continue
   }
   if(now<e.challengeUntil){
    e.act='warn';e.angle=Math.atan2(e.x-p.x,e.z-p.z)
    continue
   }
  }
  if(e.target!==p.id||e.alert<=now)alert(e,p)
  if(e.beast&&!(state.barkAt>now)){
   state.barkAt=now+6;call(game,c,'dog',e)
  }else if(e.command&&!state.order){
   state.order=true;call(game,c,e.command,e)
  }else if(c.kind==='keep'&&p.stamina<25&&d<6&&!e.beast&&!(state.winded>now)){
   state.winded=now+40
   call(game,c,'winded',e)
  }else if(!state.hunt||state.hunt<=now)call(game,c,'seen',e)
  state.hunt=now+6;state.foe=p.id
  // A shout or dog bark carries across the camp and wakes sleepers in nearby tents.
  for(const o of crew)if(!o.target&&!o.fled&&!o.surrendered&&(o.squad===e.squad||e.beast&&o.squad!=='vault')&&distance(o,e)<(e.beast?22:16))alert(o,p)
 }
 checkMorale(game,c,crew,state,now)
 if(c.kind==='depot')tickFieldGun(game,c,state,crew,players,ops)
 const target=players.find(p=>p.id===state.foe)
 if(state.due||target&&state.hunt>now)alarm(game,c,state,crew,target||players[0],ops)
 // Fetch the captain when the outer yard is attacked and the captain has not yet engaged.
 const captain=crew.find(e=>(e.command||e.leader&&c.size>=1)&&!e.target&&!e.fled&&!e.surrendered)
 if(captain&&target&&state.hunt>now&&distance(captain,target)>13&&!state.caller){
  const runner=crew.find(e=>e.target&&!e.beast&&!e.leader&&!e.fled&&!e.surrendered&&e.id!==state.runner&&e.task!=='coward')
  if(runner){state.caller=runner.id;call(game,c,'fetch',runner)}
 }
 if(state.caller){
  const caller=crew.find(e=>e.id===state.caller&&!e.fled&&!e.surrendered)
  if(!caller||!captain||captain.target)state.caller=0
  else if(distance(caller,captain)<4.2){
   alert(captain,target||players[0])
   for(const o of crew)if(!o.target&&!o.fled&&!o.surrendered&&distance(o,captain)<11)alert(o,target||players[0])
   state.caller=0
  }else ops.approach(game,caller,captain,4.1)
 }
 // The handler points the dog round the side. Defeat the handler and
 // the dog runs home, so it never has to be killed to take the camp.
 const handler=c.size&&c.dog&&crew.find(e=>e.special==='handler'&&!e.surrendered&&!e.fled)
 const liveCount=crew.filter(e=>!e.beast&&!e.fled&&!e.surrendered).length
 for(const e of crew){
  if(e.beast){
   e.yaw=-e.angle
   if(c.size&&c.dog&&!handler){e.fled=true;e.target=e.wind=0;continue}
  }
  if(e.surrendered||e.fled||e.act==='warn')continue
  if(e.stun>now||e.id===state.caller||e.id===state.runner&&!state.silent&&!state.rang&&target&&state.hunt>now)continue
  const p=players.find(p=>p.id===e.target)
  if(e.relief&&distance(e,c)>c.radius+10&&e.relief>now){
   ops.approach(game,e,c,4.3);continue
  }
  if(e.special&&support(game,e,p,crew,ops))continue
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
   }else if(handler&&handler.target===p.id&&d>4&&d<14){
    const a=Math.atan2(handler.x-p.x,handler.z-p.z)+(e.id%2?1.6:-1.6)
    const flank={x:p.x+sin(a)*2.5,z:p.z+cos(a)*2.5}
    ops.approach(game,e,ops.ground(game,flank.x,flank.z)?flank:p,5)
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
  // Seek cover behind camp objects during ranged reloads or under fire.
  const ranged=!!e.gun||e.kind==='archer'
  const seekingCover=!e.command&&ranged&&!e.wind&&distance(p,e)>5&&(e.swung>now-2.4&&(e.move==='shot'||e.move==='arrow')||e.gunReady>now||p.aim&&(isGun(p.tool)||bowLike(p.tool)))
  if(seekingCover){
   if(e.movingFrom!==e.swung&&!(e.coverUntil>now)){
    const posts=c.posts.filter(o=>o[4]==='cover').map(o=>campPoint(c,...o))
    const spots=[...coverSpots(c,p),...posts].filter(q=>distance(q,e)>1.5&&distance(q,e)<16&&ops.ground(game,q.x,q.z))
    e.movingFrom=e.swung;e.coverUntil=now+2.2
    e.cover=spots.sort((a,b)=>distance(a,e)-distance(b,e))[0]||campPoint(c,e.x<c.x?4:-4,-3)
   }
   if(e.cover&&distance(e,e.cover)>.6){ops.approach(game,e,e.cover,3.4);continue}
  }
  ops.fight(game,e,c,players)
 }
}
export function occupy(game,c,players,ops){
 const {w}=game,now=w.time,s=w.encounters[c.id]??={}
 if(s.retired)return
 if(s.garrison)c={...c,faction:s.garrison}
 const near=players.filter(p=>distance(p,c)<150&&!p.deck)
 if(s.cleared&&s.back<=now&&!near.length&&![...game.world.active.values()].some(p=>distance(p.travel||p.ship,c)<195)){
  reoccupy(game,c,s)
  return
 }
 if(!near.length){
  if(s.hunt){s.hunt=0;s.pull=0;for(const e of w.enemies)if(e.group===c.id)e.target=e.wind=e.walk=0}
  return
 }
 const q=near.reduce((a,b)=>distance(a,c)<distance(b,c)?a:b),range=distance(q,c)
 if(refuge(game.world,c)||w.builds.some(b=>b.done&&inside(b,c,c.radius))){
  s.retired=true;w.enemies=w.enemies.filter(e=>e.group!==c.id);return
 }
 if(!s.discovered&&range<54){s.discovered=true;game.msg(c.name+'  ·  '+sizes[c.size],'toll',q.id)}
 s.round??=0
 if(c.prisoner&&!s.freed&&range<24){
  const at=prisonerPoint(c)
  for(const p of near)if(distance(p,at)<7&&Math.abs(p.y-game.t.height(at.x,at.z))<3){
   const key='bound'+p.id+c.id
   if(game.world.cool.get(key)>now)continue
   game.world.cool.set(key,now+DAY)
   game.msg(at.name+' · “Cut me loose. I can walk.”','',p.id)
  }
 }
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
 if(!s.cleared&&!crew.some(e=>!e.fled&&!e.surrendered)&&!s.due){
  s.cleared=true;s.still=now+1.3;s.back=now+(3+c.size)*DAY
  taken(game,c,q)
  game.msg(c.name+' taken  ·  '+(c.chest?'Search the strongroom':'Search the chest by the fire'),'success',q.id)
 }
 musterTeam(game,c,s,crew,near,ops.ground)
 if(s.cleared){
  // The last flag can fall miles away. Wait for somebody to come back
  // before ringing off the shift, then keep one clock for every witness.
  if(c.id==='den-mine'&&range<28&&game.world.w.factions?.pines.gone)s.shift??=now
  if(c.id==='den-depot'&&game.world.w.factions?.cinder.gone)s.gunSpiked=s.nest=true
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
 const awake=near.filter(o=>distance(o,c)<100&&!shelter(w,o)&&o.cave!=='secondShaft'&&!passage(game.world,o,c.faction)&&!refuge(game.world,o,!!o.row)&&(distance(o,c)>56||challengeAt(game.world,o,c.id,!!s.hunt)))
 if(awake.length)watch(game,c,s,crew,awake,ops)
 else for(const e of crew)e.target=e.wind=e.walk=0
}
export function outlawTick(game,players,ops){
 for(const c of hideouts)occupy(game,c,players,ops)
}

const hazardCamps=hideouts.filter(c=>c.objects?.some(o=>o[0]==='powder'||o[0]==='boiler'||o[0]==='chute'))

// Hilltop lumber depot field gun covers the road approach until flanked and spiked.
function tickFieldGun(game,c,state,crew,players,ops){
 if(state.gunSpiked||state.cleared)return
 const now=game.w.time
 if(state.gunReady>now)return
 const gunObj=c.objects.find(o=>o[0]==='fieldgun')
 if(!gunObj||!crew.some(e=>!e.beast&&!e.fled&&!e.surrendered&&e.squad!=='vault'))return
 const gunAt=campPoint(c,gunObj[1],gunObj[2])
 gunAt.y=game.t.height(gunAt.x,gunAt.z)
 const cf=cos(c.facing),sf=sin(c.facing)
 for(const p of players){
  const d=distance(gunAt,p)
  if(d<10||d>58)continue
  const dx=p.x-c.x,dz=p.z-c.z,lu=dx*cf-dz*sf,lv=dx*sf+dz*cf
  if(lv<13||Math.abs(lu)>lv*.72)continue
  if(!ops.sight(game,{...gunAt,y:gunAt.y+1.1},p,eyes(p)))continue
  state.gunReady=now+4.6;state.hunt=Math.max(state.hunt||0,now+6);state.foe=p.id
  const ang=Math.atan2(p.x-gunAt.x,p.z-gunAt.z)
  game.emit({type:'combat',kind:'report',gun:'musket',at:{x:gunAt.x,y:gunAt.y+1.1,z:gunAt.z},yaw:ang,pitch:0})
  game.emit({type:'combat',kind:'burst',at:{x:p.x,y:p.y+.6,z:p.z},powder:true})
  ops.defend(game,p,{...gunAt,name:'Field gun'},34,'shot')
  break
 }
}
export function spikeGun(game,p,campId){
 const c=byRoad.get(campId)
 const obj=c?.objects?.find(o=>o[0]==='fieldgun')
 if(!obj)return false
 const s=game.w.encounters?.[c.id]
 if(!s?.spawned||s.retired||s.gunSpiked)return false
 const at=campPoint(c,obj[1],obj[2])
 if(distance(p,at)>3.6)return false
 s.gunSpiked=true;s.changed=game.w.time
 call(game,c,'spike',at)
 game.msg('Field gun spiked  ·  The road below is clear','success',p.id)
 return true
}
function releaseChute(game,p,c,state,impact){
 if(state.chuteTripped)return false
 const obj=c.objects.find(o=>o[0]==='chute')
 if(!obj)return false
 state.chuteTripped=true;state.changed=game.w.time
 const at=campPoint(c,obj[1],obj[2])
 at.y=game.t.height(at.x,at.z)
 game.emit({type:'combat',kind:'burst',at,powder:false})
 call(game,c,'chute',at)
 const cf=cos(c.facing),sf=sin(c.facing),now=game.w.time
 for(const e of game.w.enemies){
  if(e.group!==c.id||e.hp<=0)continue
  const dx=e.x-c.x,dz=e.z-c.z,lu=dx*cf-dz*sf,lv=dx*sf+dz*cf
  if(lu>-13&&lu<-2&&lv>1&&lv<18){
   e.stun=Math.max(e.stun||0,now+3.5)
   if(impact)impact(game,e,p,95,'smash',{x:e.x,y:e.y+1,z:e.z},1)
   else if(p?.skills)game.strike(e,p,95)
    else e.hp=Math.max(0,e.hp-95)
  }
 }
 game.msg('Log chute tripped  ·  Heavy timber thunders down the hill','success',p?.id)
 return true
}
export function tripChute(game,p,campId,impact){
 const c=byRoad.get(campId)
 const obj=c?.objects?.find(o=>o[0]==='chute')
 if(!obj)return false
 const s=game.w.encounters?.[c.id]
 if(!s?.spawned||s.retired||s.chuteTripped)return false
 const at=campPoint(c,obj[1],obj[2])
 if(distance(p,at)>4.8)return false
 return releaseChute(game,p,c,s,impact)
}
// Only an actual stop on powder, boiler, or log-chute chock after the ray misses nearer
// people, walls and trees. All pellets from this shot share one blast.
export function ignite(game,p,stop,impact,defend){
 if(!stop)return
 for(const c of hazardCamps){
  if(Math.abs(stop.x-c.x)>22||Math.abs(stop.z-c.z)>22)continue
  const state=game.w.encounters?.[c.id]
  if(!state||state.retired)continue
  for(const [kind,u,v,w,d,h] of c.objects){
   if(kind!=='powder'&&kind!=='boiler'&&kind!=='chute')continue
   if((kind==='powder'||kind==='boiler')&&state.blown)continue
   if(kind==='chute'&&state.chuteTripped)continue
   const at=campPoint(c,u,v),dx=stop.x-at.x,dz=stop.z-at.z
   at.y=game.t.height(at.x,at.z)
   if(Math.abs(dx*cos(c.facing)-dz*sin(c.facing))>w/2+.15||Math.abs(dx*sin(c.facing)+dz*cos(c.facing))>d/2+.15||stop.y>at.y+h+.12)continue
   if(kind==='chute'){releaseChute(game,p,c,state,impact);return}
   state.blown=true;state.changed=game.w.time
   game.emit({type:'combat',kind:'burst',at,powder:true})
   if(kind==='boiler')call(game,c,'boiler',at)
   const base=kind==='boiler'?175:155,fall=kind==='boiler'?18:20
   const force=e=>Math.round(base-fall*Math.hypot(e.x-at.x,e.y-at.y,e.z-at.z))
   for(const e of game.w.enemies){
    if(e.group!==c.id||e.hp<=0||force(e)<=0)continue
    impact(game,e,p,force(e),'smash',{x:e.x,y:e.y+1,z:e.z},.8)
   }
   for(const q of game.active.values())if(!q.down&&q.hp>0&&!game.below?.has(q.id)&&force(q)>0)defend(game,q,at,force(q),'shot')
   return
  }
 }
}
