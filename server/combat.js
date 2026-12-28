import {arc,bowVelocity,bowRange,campObstacle,chainWindow,costs,encounters,fighters,focusTime,gravity,mastery,parryWindow,shelter} from '../shared/combat.js'
import {distance,goods,inside,structureCollision,townSites} from '../shared/rules.js'

// World calls initCombat after restoring the terrain, resetCombat on join,
// exit and rescue, and tickCombat once per 100 ms before the raid loop.
// Route sword/bow attacks and {type:'combat', move:'bash'|'dodge'|'attack'}
// here. Poses carry guard and aim. Dodge uses signed right and fwd inputs.
// World retains strike, raid scheduling and raidDefend at blade contact.
// Only enemies tagged wild belong to the encounter AI.
const {sin,cos,atan2,hypot,abs,min,max}=Math
const emit=(game,kind,fields)=>game.emit({type:'combat',kind,...fields})
const point=(a,up=0)=>({x:a.x,y:a.y+up,z:a.z})
const bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z)
const dot=(a,b,angle)=>((a.x-b.x)*sin(angle)+(a.z-b.z)*cos(angle))/max(.001,distance(a,b))
const camps=new Map(encounters.map(c=>[c.id,c]))

// Only persistent results belong in the save. A guard edge, an arrow in
// flight, or an outstanding attack must never be inherited on reconnect.
export function initCombat(game){
  game.w.encounters??={}
  for(const c of game.camps||encounters)game.w.encounters[c.id]??={}
  // A reconnect must never take damage from a windup it couldn't see.
  for(const e of game.w.enemies){
    if(e.wild){
      e.wind=0;e.target=0
      e.next=max(game.w.time+.85,e.next||0)
    }
  }
  const town=game.camps?[]:townSites.map(b=>({...b,y:game.t.height(b.x,b.z),done:true}))
  game.combat={town,stances:new Map(),shots:[],cuts:[],rest:new Map(),serial:0}
}
function stance(game,p){
  const map=game.combat.stances
  p.stamina??=100
  if(!map.has(p.id))map.set(p.id,{last:-10,guardAt:-10,ready:0,step:0,aimAt:null})
  const state=map.get(p.id),now=game.w.time
  if(p.guard&&p.tool==='sword'){
    if(!state.guard&&now>=state.ready){
      state.guardAt=now
      state.ready=now+.65
    }
    state.guard=true
  }else state.guard=false
  if(!p.aim||p.tool!=='bow')state.aimAt=null
  else state.aimAt??=now
  return state
}
function solid(game,q){
  return game.w.builds.some(b=>b.done&&structureCollision(b,q,.09))||
    game.combat.town.some(b=>structureCollision(b,q,.09))
}
function bodyBlocked(game,q){
  return solid(game,q)||game.nodes.some(n=>n.type!=='berry'&&!game.w.felled[n.id]&&
    abs(n.x-q.x)<1.45&&abs(n.y-q.y)<1.5&&distance(q,n)<(n.type==='pine'?.45:.88)*n.s)
}
// Sample construction and trunks along the actual line of fire. The ground
// ray uses the volumetric lattice, including player-cut tunnels and banks.
function obstacle(game,a,b){
  const v={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z}
  const len=hypot(v.x,v.y,v.z)
  if(len<.01)return null
  const ground=game.t.ray(a,v,len)
  const limit=ground?hypot(ground.x-a.x,ground.y-a.y,ground.z-a.z)/len:1
  const nodes=game.nodes.filter(n=>n.type!=='berry'&&!game.w.felled[n.id]&&
    abs(n.x-a.x)<=abs(v.x)+1.2&&abs(n.z-a.z)<=abs(v.z)+1.2)
  for(let i=1,n=Math.ceil(len/.18);i<=n&&i/n<=limit;i++){
    const q={x:a.x+v.x*i/n,y:a.y+v.y*i/n,z:a.z+v.z*i/n}
    if(solid(game,q)||campObstacle(game.w,q,game.t,true)||nodes.some(o=>q.y>=o.y-.1&&q.y<=o.y+(o.type==='pine'?5:.92)*o.s&&
      distance(q,o)<(o.type==='pine'?.195:.69)*o.s))return q
  }
  return ground
}
function visible(game,a,b){
  // A player's own deck is a hand of cards. Only a ship's has a name.
  if(a.deck?.id||b.deck?.id)return a.deck?.id===b.deck?.id&&(a.deck.hull?hullPlan(a.deck.hull).unwalled:unwalled)(a.deck,b.deck)
  return !obstacle(game,point(a,1.41),point(b,1.19))
}
function stun(e,now,duration){
  e.stun=now+duration
  e.wind=0
  e.guard=false
  e.next=e.stun+.22
  e.walk=0
}
// Whoever is hit wants to know by whom, and so does everybody at the fire.
function rouse(game,e,p){
  const now=game.w.time
  for(const o of game.w.enemies)if(o.group===e.group&&o.hp>0&&(o===e||distance(o,e)<17)){
    o.sore=now+11;o.alert=now+11
    if(!o.target){o.target=p.id;o.next=max(o.next||0,now+(o===e?.5:.9))}
  }
}
// One of them at a time, and somebody new to it is given time to breathe.
const breath=p=>(p.skills?.fighting||0)<3?1.6:(p.skills?.fighting||0)<6?.75:.35
function impact(game,e,p,n,kind,at,force=0){
  if(e.hp<=0)return
  if(e.wild&&!e.deck&&p?.id)rouse(game,e,p)
  const {time}=game.w
  if(e.wild){
    if(!e.wind)e.target=p.id
    e.alert=time+5
  }
  if(force&&(e.wild||e.raid)){
    const d=max(.2,distance(p,e))
    e.pushX=(e.x-p.x)*force/d
    e.pushZ=(e.z-p.z)*force/d
  }
  game.strike(e,p,n)
  emit(game,kind,{id:p.id,enemy:e.id,at,n,fatal:e.hp<=0})
  if(e.hp<=0){
    const level=mastery.find(m=>m.rank===p.skills.fighting)
    if(level)game.msg(level.name+'  ·  '+level.effect,'success',p.id)
    if(e.kind==='captain'){
      for(const ally of game.w.enemies){
        if(ally.hp>0&&ally.group===e.group)stun(ally,time,1.6)
      }
      game.msg(e.sailor?'Their captain is down  ·  The crew falter':e.deck?'Sergeant down  ·  The guards falter':'Captain down  ·  The bandits falter','toll')
    }
  }
}
function strike(game,{p,origin,step,bash}){
  const {w}=game
  if(!game.active.has(p.id)||p.tool!=='sword'||p.hp<=0||!p.deck?.id&&distance(p,origin)>2.3)return
  // Swing a short fan out from the blade. There is some forgiveness beside
  // the hilt, but no locking onto foes behind the player or on another floor.
  const targets=[]
  for(const e of w.enemies){
    const d=distance(p,e),front=dot(p,e,-p.yaw)
    if(e.hp<=0||hypot(d,p.y-e.y)>=3.8||abs(p.y-e.y)>2.25||front<(d<.85?-.28:step===2?.58:.44))continue
    if(bash&&(d>2.54||front<.56))continue
    if(!visible(game,p,e))continue
    targets.push({e,score:d-1.65*front})
  }
  targets.sort((a,b)=>a.score-b.score)
  const heavy=step===3
  for(const {e} of targets.slice(0,heavy&&p.skills.fighting>=3?2:1)){
    const counter=e.open>w.time
    const at=point(e,1.27)
    if(bash){
      stun(e,w.time,1.08)
      e.open=e.stun
      impact(game,e,p,14,'smash',at,.84)
      continue
    }
    const blocked=e.guard&&dot(e,p,e.angle)>.03&&!counter
    if(blocked&&!heavy){
      emit(game,'deflect',{id:p.id,enemy:e.id,at})
      e.braced=w.time+.19
      continue
    }
    const base=p.gear.steel?(w.found?.forge?62:46):29
    const marked=e.mark>w.time
    const damage=base+(marked?14:0)+(counter?(p.skills.fighting>=10?base:18):heavy?10:0)
    if(counter)e.open=0
    if(marked)e.mark=0
    if(e.wild){
      if(heavy||!e.wind&&e.kind!=='captain'&&e.kind!=='vanguard')stun(e,w.time,heavy?.66:.27)
    }
    impact(game,e,p,p.workshop?.edge>w.time?Math.round(damage*1.2):damage,marked?'finish':counter?'counter':blocked?'break':heavy?'heavy':'cut',at,heavy?.41:.15)
  }
}
function fire(game,source,pos,v,life,damage){
  const id=++game.combat.serial
  game.combat.shots.push({id,source,pos,v,life,damage,t:0})
  emit(game,'arrow',{shot:id,id:source.id,pos,v,life,hostile:!!source.wild})
}
// Somebody else's arrow, sent to help: from a friend's rail, at whoever is
// giving them trouble.
export function cover(game,p,from,to,damage){
  const d=hypot(to.x-from.x,to.y-from.y,to.z-from.z),t=max(.12,d/27),lead=arc({x:0,y:0,z:0},{x:0,y:0,z:0},t).y
  fire(game,{id:p.id,skills:{fighting:0},gear:{}},from,{x:(to.x-from.x)/t,y:(to.y-from.y-lead)/t,z:(to.z-from.z)/t},t+.5,damage)
}
function expend(p,state,now,cost){
  p.stamina=max(0,p.stamina-cost)
  state.rest=now+.74
}
function activeMove(game,p,state,a){
  const now=game.w.time
  const dodge=a.move==='dodge'
  if(!dodge&&(p.tool!=='sword'||!p.guard||p.skills.fighting<2))return
  if(dodge&&(p.boat||p.y<-.28||state.dodgeReady>now||state.bashUntil>now))return
  if(!dodge&&(state.bashReady>now||game.cool.get(p.id)>now))return
  const cost=costs[a.move]
  if(p.stamina<cost){
    if(!(state.warn>now)){
      game.msg('Recover stamina','',p.id)
      state.warn=now+1.5
    }
    return
  }
  if(dodge){
    if(!Number.isFinite(a.right)||!Number.isFinite(a.fwd)||abs(a.right)>2||abs(a.fwd)>2)return
    const len=hypot(a.right,a.fwd)
    const f=len>.12?a.fwd/len:-1,r=len>.12?a.right/len:0
    const x=sin(p.yaw)*f+cos(p.yaw)*r,z=-cos(p.yaw)*f+sin(p.yaw)*r
    // The burst uses the normal client collision solver. The server grants
    // only the first quarter second of evasion, never a new position.
    state.evadeUntil=now+.27;state.refunded=false
    state.dodgeReady=now+.72
    state.aimAt=null
    state.step=p.chain=0
    game.combat.cuts=game.combat.cuts.filter(c=>c.p!==p)
    game.cool.set(p.id,max(game.cool.get(p.id)||0,now+.25))
    p.dodgeAt=now
    emit(game,'dodge',{id:p.id,x,z,r})
  }else{
    state.bashReady=now+2.3
    state.bashUntil=now+.44
    state.last=now
    state.step=p.chain=0
    game.cool.set(p.id,now+.49)
    game.combat.cuts.push({p,origin:point(p),at:now+.12,bash:true})
    p.bashAt=now
    emit(game,'bash',{id:p.id})
  }
  expend(p,state,now,cost)
}
export function combatAction(game,p,a){
  if(!p||game.active.get(p.id)!==p||p.hp<=0)return
  const {w}=game,now=w.time
  const state=stance(game,p)
  if(a.type==='combat'){
    if(a.move==='dodge'||a.move==='bash')return activeMove(game,p,state,a)
    if(a.move!=='attack')return
  }
  if(game.cool.get(p.id)>now||!['bow','sword'].includes(p.tool))return
  if(p.tool==='bow'&&!p.gear.bow)return game.msg('Craft a yew bow first  ·  C','',p.id)
  if(p.tool==='bow'){
    const focused=state.aimAt!=null&&now-state.aimAt>=focusTime
    const v=bowVelocity(p.yaw,p.pitch,p.keeps?.includes('gilt')?48:undefined)
    game.cool.set(p.id,now+.64)
    state.aimAt=now
    if(game.loose?.(p,a.at))return game.emit({type:'swing',id:p.id,tool:p.tool,step:state.step})
    fire(game,p,point(p,p.boat?1.26:1.61),v,bowRange/hypot(v.x,v.y,v.z),Math.round((focused?35:21)*(p.workshop?.edge>now?1.2:1)))
  }else{
    state.step=p.chain=now-state.last<=chainWindow?state.step%3+1:1
    state.last=p.cutAt=now
    game.cool.set(p.id,now+.37)
    game.combat.cuts.push({p,step:state.step,origin:point(p),at:now+.19})
  }
  game.emit({type:'swing',id:p.id,tool:p.tool,step:state.step})
}
// A body is a vertical cylinder swept against a segment each server tick.
// Test nearest contact first, even if multiple targets line up in one tick.
function intercept(a,b,target){
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
  const rx=target.x-a.x,rz=target.z-a.z,rr=target.boat?.52:.385
  const c=dx*dx+dz*dz,projection=rx*dx+rz*dz
  const h=projection*projection-c*(rx*rx+rz*rz-rr*rr)
  if(h<0)return null
  let lo=0,hi=1
  if(c>.00001){
    lo=max(lo,(projection-Math.sqrt(h))/c)
    hi=min(hi,(projection+Math.sqrt(h))/c)
  }else if(hypot(rx,rz)>rr)return null
  const bottom=target.y+.12-a.y,top=target.y+(target.boat?1.55:1.9)-a.y
  if(abs(dy)>.00001){
    lo=max(lo,(dy>0?bottom:top)/dy)
    hi=min(hi,(dy>0?top:bottom)/dy)
  }else if(bottom>0||top<0)return null
  if(hi<lo)return null
  return {u:lo,x:a.x+dx*lo,y:a.y+dy*lo,z:a.z+dz*lo}
}
function advance(game,shot){
  const {w}=game,{life,source,pos,v,id}=shot
  if(!source.wild&&!game.active.has(source.id))return false
  const a=arc(pos,v,shot.t)
  shot.t=min(life,shot.t+.1)
  const b=arc(pos,v,shot.t)
  let hit=null,victim
  for(const t of source.wild?standing(game):w.enemies){
    if(t.hp<=0||source.wild&&shelter(w,t))continue
    const q=intercept(a,b,t)
    if(q&&(!hit||q.u<hit.u)){hit=q;victim=t}
  }
  const stop=obstacle(game,a,hit||b)
  if(!hit&&!stop&&shot.t<life)return true
  emit(game,'stick',{shot:id,at:stop||hit||b,ground:!!stop})
  if(!hit||stop)return false
  if(source.wild)defend(game,victim,source,shot.damage,'arrow',pos)
  else{
    const head=hit.y-victim.y>1.51&&shot.damage>21
    const armored=['vanguard','captain'].includes(victim.kind)
    if(victim.guard&&dot(victim,pos,victim.angle)>0&&!head){
      emit(game,'deflect',{id:source.id,enemy:victim.id,at:hit})
      return false
    }
    const precise=head&&(!armored||source.skills.fighting>=6)
    if(shot.damage>21&&(game.traits||w.encounters).rook.looted)victim.mark=w.time+5
    if(precise&&victim.wild)stun(victim,w.time,.52)
    impact(game,victim,source,shot.damage+(precise?23:0),precise?'head':'pierce',hit,.14)
  }
  return false
}
function defend(game,p,e,damage,move,from=e){
  const now=game.w.time,state=stance(game,p)
  if(now<state.evadeUntil){
    if((game.traits||game.w.encounters).cinder.looted&&!state.refunded){
      p.stamina=min(100,p.stamina+12)
      state.refunded=true
    }
    emit(game,'evade',{id:p.id,enemy:e.id,at:point(p,1.1)})
    if(move!=='arrow')e.open=now+.69
    return
  }
  const block=state.guard&&p.stamina>=costs.block&&dot(p,from,-p.yaw)>.12&&now-state.last>.32
  const parry=block&&now-state.guardAt<=parryWindow
  const at=point(p,1.32)
  if(block&&!parry)expend(p,state,now,move==='crush'?costs.crush:costs.block)
  if(parry){p.stamina=min(100,p.stamina+14);state.guardAt=-10}
  if(parry||block&&move!=='crush'){
    emit(game,parry?'parry':'block',{id:p.id,enemy:e.id,at,from:point(from)})
    if(parry&&move!=='arrow'){
      stun(e,now,1.22)
      e.open=e.stun
    }
    if(p.perks.guard&&(move==='raid'||parry&&move!=='arrow'))impact(game,e,p,24,'riposte',point(e,1.18),.22)
    return
  }
  if(p.safe>game.w.time)return
  const n=Math.ceil(damage*(block?.4:1)*(p.gear.coat?.5:1))
  p.hp-=n
  emit(game,block?'crack':'hurt',{id:p.id,enemy:e.id,at,from:point(from),n,move})
  if(p.hp<=0&&!game.fallen?.(p))game.rescue(p)
}

function ground(game,x,z,raid=false){
  const q={x,y:game.t.height(x,z),z}
  return q.y>.08&&!campObstacle(game.w,q,game.t)&&(raid||!shelter(game.w,q))&&!bodyBlocked(game,q)?q:null
}
function place(game,c,i){
  for(let j=0;j<48;j++){
    const a=i*2.1+j*2.4,r=1.35+j*.12
    const q=ground(game,c.x+r*cos(a),c.z+r*sin(a))
    if(q&&game.w.enemies.every(e=>distance(q,e)>.96)&&localCrew(game).every(p=>distance(q,p)>1.45))return q
  }
}
function encountersTick(game,players){
  const {w}=game
  for(const c of game.camps||encounters){
    const state=w.encounters[c.id]
    if(c.route&&!w.guild)continue
    // A settlement built over an outpost takes precedence over its scenery
    // and cannot leave invulnerable fighters trapped inside a hearth hall.
    if(state.retired)continue
    if(c.reward&&w.builds.some(b=>b.done&&inside(b,c,2.5))){
      state.retired=true
      w.enemies=w.enemies.filter(e=>e.group!==c.id)
      continue
    }
    const nearest=players.reduce((a,b)=>distance(a,c)<distance(b,c)?a:b)
    const range=distance(c,nearest)
    if(!state.discovered&&range<14){
      state.discovered=true
      game.msg(c.name+(c.route?'  ·  Rival patrol':'  ·  Bandit camp'),'toll')
    }
    if(!state.spawned&&!(state.retry>w.time)&&range<25&&players.some(p=>(game.camps||abs(p.x)>15)&&distance(p,c)<25)){
      const start=w.enemies.length
      for(const [i,kind] of c.members.entries()){
        const q=place(game,c,i)
        if(!q)break
        const {name,hp}=fighters[kind]
        w.enemies.push({...q,id:++w.serial,wild:true,kind,group:c.id,index:i,name,hp,
          angle:c.route?0:c.facing+Math.PI,walk:0,wind:0,next:w.time+1+i*.32,beat:0})
      }
      if(w.enemies.length===start+c.members.length)state.spawned=true
      else{w.serial-=w.enemies.length-start;w.enemies.splice(start);state.retry=w.time+5}
    }
    if(!state.spawned)continue
    if(!state.cleared&&!w.enemies.some(e=>e.group===c.id&&e.hp>0)){
      state.cleared=true;if(game.spoils)state.still=w.time+2.6
      game.msg(c.route?c.name+' disbanded':c.name+' cleared  ·  Recover supplies by the fire','success')
    }
    if(state.cleared&&!state.looted&&!(state.still>w.time)&&c.reward&&range<2.3&&players.some(p=>
      distance(p,c)<2.3&&abs(p.y-game.t.height(c.x,c.z))<2.4)){
      state.looted=true
      const rewards=[]
      for(const [k,v] of Object.entries(c.reward)){
        w.stock[k]+=v;rewards.push('+'+v+' '+goods[k].toLowerCase())
      }
      if(game.spoils)game.spoils(c)
      else{
        game.msg(c.name+'  ·  '+rewards.join('  '),'coin')
        game.msg(c.prize+'  ·  '+c.effect,'success')
      }
    }
  }
}
function move(game,e,dx,dz,avoid=true){
  const d=hypot(dx,dz)
  if(d<.01)return false
  // Probe a fan of steps on either side. Keep the successful side for the
  // next step, so an obstacle doesn't make a pursuing swordsman oscillate.
  const side=e.side||1
  for(const offset of avoid?[0,.52,-.52,1,-1,1.49,-1.49,1.8,-1.8]:[0]){
    const a=side*offset,x=e.x+dx*cos(a)-dz*sin(a),z=e.z+dz*cos(a)+dx*sin(a)
    const q=ground(game,x,z,e.raid)
    if(!q||abs(q.y-e.y)>.47)continue
    const collides=o=>e!==o&&o.hp>0&&distance(o,q)<.77&&distance(o,q)<distance(o,e)
    if(game.w.enemies.some(collides)||localCrew(game).some(collides))continue
    if(offset)e.side=Math.sign(a)
    e.walk=min(1,d*3.6)
    e.stride=atan2(e.x-x,e.z-z)-e.angle
    Object.assign(e,q)
    return true
  }
  return false
}
function approach(game,e,dest,speed,turn=true){
  const d=distance(e,dest)
  if(d<.17)return
  const rate=min(d,speed*.1)/d
  if(turn)e.angle=bearing(e,dest)
  move(game,e,(dest.x-e.x)*rate,(dest.z-e.z)*rate)
}
function patrol(game,e,c){
  if(c.route){
    // Each patrol follows its officer in order, with a new leader if the
    // front rank is lost. Route progress survives a chase or a world save.
    const pack=game.w.enemies.filter(o=>o.group===e.group&&o.hp>0)
    const i=pack.indexOf(e)
    if(i>0){
      const leader=pack[i-1],d=distance(leader,e)
      if(d>1.74)approach(game,e,leader,min(2.68,.9+d*.52))
      else e.angle=leader.angle
      return
    }
    const state=game.w.encounters[c.id]
    state.leg??=1
    const [x,z]=c.route[state.leg]
    if(distance(e,{x,z})<.88||game.w.time>state.until){
      state.leg=(state.leg+1)%c.route.length;state.until=game.w.time+13
    }
    state.until??=game.w.time+13
    approach(game,e,{x,z},1.58)
  }else{
    const a=e.index*2.08+Math.floor((game.w.time+e.index*1.7)/7)*.84
    const r=e.kind==='bandit'?4.3:1.83
    const q={x:c.x+cos(a)*r,z:c.z+sin(a)*r}
    if(distance(e,q)>.64)approach(game,e,q,1.05)
    else e.angle=-a-Math.PI/2
  }
}
function aimAt(e,p){
  e.angle=bearing(e,p)
  e.aimX=p.x;e.aimY=p.y+1.04;e.aimZ=p.z
}
function release(game,e,p,stats){
  const now=game.w.time
  e.wind=0;e.next=now+stats.recovery;e.swung=now
  if(e.move!=='arrow')game.combat.rest.set(p.id,now+(e.follow>now?.1:breath(p)))
  if(e.move==='arrow'){
    const origin=point(e,1.48),dx=e.aimX-e.x,dz=e.aimZ-e.z
    const t=max(.2,hypot(dx,dz)/17)
    fire(game,e,origin,{x:dx/t,y:(e.aimY-origin.y)/t+gravity*t*.5,z:dz/t},1.19,stats.damage)
    return
  }
  const crush=e.move==='crush',stab=e.move==='thrust',knife=e.move==='knife'
  if((stab||knife)&&!e.deck){
    const step=knife?.4:.48
    move(game,e,-sin(e.angle)*step,-cos(e.angle)*step,false)
  }
  if(distance(p,e)>(knife?1.74:e.kind==='archer'?1.95:stats.reach+.23)||abs(e.y-p.y)>1.92||
    dot(e,p,e.angle)<(stab?.83:crush?.54:.28)||!visible(game,e,p)){
    emit(game,'miss',{enemy:e.id,at:point(e,1.35)})
    return
  }
  defend(game,p,e,knife?8:stats.damage+(crush?10:0),e.move)
  // A cutthroat follows a successful cut with the off hand at close
  // quarters. Parrying, dodging or backing off breaks the sequence.
  if(e.kind==='bandit'&&!knife&&e.target===p.id&&!(now<e.open)){
    e.follow=now+1.05
    e.next=now+.46
  }
}
function fight(game,e,c,players){
  const {w}=game,now=w.time,stats=fighters[e.kind]
  e.walk=0;e.guard=false
  const y=game.t.height(e.x,e.z)
  if(y<.05||shelter(w,e)||solid(game,e)){
    const q=place(game,c,e.index)
    if(q)Object.assign(e,q)
    e.wind=0;e.next=now+2
    return
  }
  e.y=y
  if(now<e.stun)return
  const allowed=p=>p&&p.hp>0&&!shelter(w,p)&&distance(p,c)<(e.sore>now?52:c.route?17:14)
  let p=players.find(q=>q.id===e.target)
  if(!allowed(p)||now>e.alert){e.target=0;e.wind=0;p=null}
  if(e.wind&&p){
    // Commit the bearing BEFORE contact. A roll, a sidestep or a sprint out
    // of the arc works even after a captain starts his overhead blow.
    if(e.wind-now>(e.move==='arrow'?.55:e.move==='cut'?.27:.44))aimAt(e,p)
    if(now+1e-6>=e.wind)release(game,e,p,stats)
    return
  }
  let best=p?distance(e,p)-2:Infinity
  for(const other of players){
    const d=distance(e,other)
    if(other===p||d>=best||!allowed(other)||d>(c.route?10.5:9.3))continue
    if(d>5&&dot(e,other,e.angle)<-.23)continue
    if(!visible(game,e,other))continue
    best=d;p=other
  }
  if(!p){
    if(c.route||distance(c,e)>7||players.some(o=>distance(c,o)<33))patrol(game,e,c)
    return
  }
  if(e.target!==p.id){
    e.target=p.id;e.next=max(e.next,now+.46)
    for(const ally of w.enemies){
      if(ally.group===e.group&&!ally.target&&distance(ally,e)<10){
        ally.alert=now+4;ally.target=p.id;ally.next=max(ally.next,now+1.14)
      }
    }
  }
  const d=distance(e,p),clear=visible(game,e,p)
  if(clear)e.alert=now+3
  e.angle=bearing(e,p)
  const bow=e.kind==='archer'&&d>3.75
  const captain=e.kind==='captain',shield=e.kind==='vanguard'
  const ranged=e.kind==='archer',reach=ranged&&!bow?1.78:stats.reach
  const heavy=captain&&e.beat%2===0||shield&&e.beat%3===1
  const stab=e.kind==='outrider'&&e.beat%2===0
  const knife=e.kind==='bandit'&&e.follow>now&&d<2.05
  const ready=d<reach+(stab?.42:0)&&clear&&(bow||abs(e.y-p.y)<1.9)
  // Give the defender room to read and answer one melee attack at a time.
  const occupied=!bow&&w.enemies.some(a=>a!==e&&a.target===p.id&&a.wind>now&&a.move!=='arrow')
  if(ready&&e.next<=now&&!occupied&&(bow||!(game.combat.rest.get(p.id)>now)||knife)){
    e.beat++
    e.move=bow?'arrow':heavy?'crush':stab?'thrust':knife?'knife':'cut'
    e.duration=knife?.51:ranged&&!bow?.68:stats.wind+(heavy?.35:0)
    e.wind=now+e.duration
    aimAt(e,p)
    return
  }
  if(now<e.swung+.42)return
  e.guard=shield&&clear&&d<10&&now>=e.next-.48
  if(!clear||!ranged&&d>reach-.42&&(!occupied||d>3.5)||ranged&&d>stats.reach){
    approach(game,e,p,stats.speed*(e.guard?.7:1),false)
  }else{
    // Flank the guard, or fall back to shooting distance after a knife cut.
    const orbit=e.index%2?1:-1
    const back=(ranged&&d<6.7?1.9:d<(occupied?2.9:1.48)?1.17:0)
    const across=(occupied?1.54:.72)*orbit
    move(game,e,(cos(e.angle)*across+sin(e.angle)*back)*.1,
      (-sin(e.angle)*across+cos(e.angle)*back)*.1)
  }
}
// The same fight on a floor that is going somewhere. Whoever owns the deck
// knows the way round it; this only knows when to strike.
export function duel(game,e,p,{gap,same,chase,shift}){
  const {w}=game,now=w.time,stats=fighters[e.kind]
  if(e.wind){
    if(e.wind-now>(e.move==='cut'?.27:.44))aimAt(e,p)
    if(now+1e-6>=e.wind){
      if(e.move==='thrust')shift(-sin(e.angle)*.48,-cos(e.angle)*.48)
      release(game,e,p,stats)
    }
    return
  }
  if(e.target!==p.id){e.target=p.id;e.next=max(e.next,now+.5)}
  const clear=same&&visible(game,e,p),captain=e.kind==='captain',shield=e.kind==='vanguard'
  if(clear)e.angle=bearing(e,p)
  const heavy=captain&&e.beat%2===0||shield&&e.beat%3===1,stab=e.kind==='outrider'&&e.beat%2===0
  const occupied=w.enemies.some(a=>a!==e&&a.target===p.id&&a.wind>now)
  if(clear&&gap<stats.reach+(stab?.42:0)&&e.next<=now&&!occupied){
    e.beat++;e.move=heavy?'crush':stab?'thrust':'cut'
    e.duration=stats.wind+(heavy?.35:0);e.wind=now+e.duration
    aimAt(e,p);return
  }
  if(now<e.swung+.42)return
  e.guard=shield&&clear&&gap<10&&now>=e.next-.48
  if(!clear||gap>stats.reach-.42&&(!occupied||gap>3.2))return chase(stats.speed*(e.guard?.7:1))
  const across=(occupied?1.3:.6)*(e.index%2?1:-1),back=gap<(occupied?2.4:1.3)?1.1:0
  shift((cos(e.angle)*across+sin(e.angle)*back)*.1,(-sin(e.angle)*across+cos(e.angle)*back)*.1)
}
export function tickCombat(game){
  const {w,combat}=game,players=standing(game)
  if(!players.length)return
  for(const id of combat.stances.keys())if(!game.active.has(id))combat.stances.delete(id)
  for(const p of players){
    const state=stance(game,p)
    if(!(state.rest>w.time))p.stamina=min(100,p.stamina+(state.guard?.4:1.8)*(p.fed>w.time?1.35:1))
  }
  for(const cut of combat.cuts)if(cut.at<=w.time)strike(game,cut)
  combat.cuts=combat.cuts.filter(c=>c.at>w.time)
  combat.shots=combat.shots.filter(s=>advance(game,s))
  encountersTick(game,players)
  for(const e of w.enemies){
    if(e.hp<=0)continue
    if(e.deck){game.onDeck?.(e);continue}
    if(hypot(e.pushX||0,e.pushZ||0)>.012){
      move(game,e,e.pushX*.58,e.pushZ*.58,false)
      e.pushX*=.42;e.pushZ*=.42
    }
    if(e.raid){
      // Orient the raid toward the same nearest crew member on every
      // client. World still controls the pursuit, strike clock and theft.
      const p=players.reduce((a,b)=>distance(a,e)<=distance(b,e)?a:b)
      const d=distance(e,p)
      e.target=p.id
      e.angle=bearing(e,p)
      e.stride=0
      e.walk=d<16&&d>1.6&&!(e.next<=w.time&&d<2.6)?.78:0
    }
    if(!e.wild)continue
    const c=(game.campIndex||camps).get(e.group)
    if(c&&fighters[e.kind]&&(!game.camps||players.some(p=>distance(p,c)<70)))fight(game,e,c,players)
  }
}

// World owns the original raid clock, retargeting and theft. Use the same
// contact timing for its blades while retaining the original Riposte perk.
export function raidDefend(game,p,e){
  e.swung=game.w.time
  defend(game,p,e,12,'raid')
}
export function resetCombat(game,p){
  for(const e of game.w.enemies)if((e.wild||e.raid)&&e.target===p.id){
    e.wind=0;e.target=0
    if(e.wild)e.next=max(game.w.time+.75,e.next||0)
  }
  p.stamina??=100
  delete p.bashAt;delete p.dodgeAt
  delete p.cutAt;delete p.chain
  p.aim=false
  p.guard=false
  game.combat.stances.delete(p.id)
  game.combat.cuts=game.combat.cuts.filter(c=>c.p.id!==p.id)
  game.combat.shots=game.combat.shots.filter(s=>s.source.id!==p.id)
}
import {localCrew} from '../shared/expedition.js'
// Nobody strikes at somebody who is already lying down.
const standing=game=>localCrew(game).filter(p=>!p.down)
import {unwalled} from '../shared/steamDeck.js'
import {hullPlan} from '../shared/hullDeck.js'
