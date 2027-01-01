import {fogAt} from '../shared/fog.js'
import {setting} from './crossings.js'
import {balance,inReeds,refuge,restAfter} from '../shared/encounters.js'
import {oddities} from '../shared/lakeOddities.js'
import {hazards} from '../shared/lakeHazards.js'
import {roadThreat} from '../shared/marches.js'
import {DAY} from '../shared/skies.js'
import {ACTIVE_MEETING_KINDS,CLEAR_RADIUS,COOL_MAX,COOL_MIN,GROUP_RADIUS,MAX_WAVE,MAX_STORM_WAVE,MEETING_KINDS,QUIET_SECONDS,isMeetingNight,meetingAt} from '../shared/waterMeetings.js'
import {inSeason} from './lakeHazards.js'
import {shadow,below} from './skyWatch.js'

const {min,max,abs,floor}=Math
const books=new WeakMap()
function account(p){
 let b=books.get(p)
 if(!b)books.set(p,b={at:0,left:100,until:0,last:'',contact:''})
 return b
}
function spend(group,kind,t,cost,contact=''){
 for(const p of group){
  const b=account(p)
  b.left=max(0,balance(b,t)-cost)
  b.at=t;b.last=kind;b.contact=contact
  b.until=t+(cost>=60?restAfter:cost)
 }
}
const can=(p,key,now,price)=>!p.down&&!p.race&&!(p.hp<=0)&&!(p.fightAt>now-restAfter)&&
 account(p).last!==key&&account(p).until<=now&&balance(account(p),now)>=price
const company=(world,at)=>[...world.active.values()].filter(p=>{
 const q=p.travel||p.ship
 return q&&!(p.hp<=0)&&!p.down&&!world.still?.has(p.id)&&(q.x-at.x)**2+(q.z-at.z)**2<GROUP_RADIUS**2
})
// Fixed places and named quarries remain in the world. Gate the first
// challenge, never the next swing of a fight or a deliberate return to a quest.
export function challengeAt(world,q,key,chosen=false){
 if(!world?.active)return true
 const now=world.w.time,p=world.active.get(q.id)
 if(!p)return true
 if(world.still?.has(p.id))return false
 const b=account(p)
 if(b.contact===key&&b.seen+12>=now){b.seen=now;b.until=now+restAfter;return true}
 const party=company(world,q)
 if(!chosen&&!(q.gunAt>now-1.6||q.cutAt>now-.6)&&party.some(o=>!can(o,key,now,60)))return false
 spend(party,key,now,65,key)
 for(const o of party)account(o).seen=now
 return true
}
export function piratePass(world,p,s,spawn){
 const now=world.w.time
 if(p?.first?.s<2)s.ambush=max(s.ambush,s.total+900)
 if(!(now>s.grace&&s.total>s.ambush)||!p||refuge(world,s,true))return
 const party=company(world,s)
 if(!party.length||party.some(o=>!can(o,'pirates',now,70)))return
 const sent=spawn()
 if(sent)spend(party,'pirates',now,80)
 s.ambush=s.total+(sent?(s.passage?46000:11000):500)
}
export function castDrift(world,p,options,place){
 const s=p.ship,t=world.w.time
 s.driftAt??=t+70+Math.random()*60
 if(world.still?.has(p.id)||t<s.driftAt||abs(s.speed||0)<1.6||world.w.province.drift.length>5||refuge(world,s,true))return
 if(world.w.fleet?.enemies?.some(e=>e.hp>0&&(e.x-s.x)**2+(e.z-s.z)**2<900**2))return
 const party=company(world,s)
 if(!party.length)return
 const pool=options.filter(([k])=>party.every(o=>can(o,k,t,8)))
 if(!pool.length)return
 let k=Math.random()*pool.reduce((a,[,o])=>a+o.odds,0)
 const kind=pool.find(([,o])=>(k-=o.odds)<=0)?.[0]
 if(kind&&place(kind))spend(party,kind,t,8)
 s.driftAt=t+190+Math.random()*170
}
function vesselFor(world,p){
 if(!p||p.hp<=0||p.down||p.soar)return null
 const q=p.travel
 if(q?.row&&!q.cave){
  const s=world.w.province?.skiffs?.[q.row]
  if(!s)return null
  return {key:'R:'+q.row,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.v||0),v:s.v||0,l:s.l||0,r:s.r||0,minSpeed:.45,isShip:false,p}
 }
 const s=p.ship
 if(!q&&s?.active&&!s.anchor&&!s.yard&&!s.board&&!s.pilotage){
  return {key:'S:'+s.id,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.speed||0),v:s.speed||0,l:0,r:0,minSpeed:.9,isShip:true,p}
 }
 return null
}

export function planCrossings(world,st,t,dt,{playerWaterPos,nearStatic,pickPlacement,spawnWaterMeeting,passingSight}){
 // Collect underway vessels (deduplicating crew sharing one ship or skiff).
 const vesselMap=new Map()
 const activeRacers=[]
 for(const p of world.active.values()){
  if(world.still?.has(p.id))continue
  if(p.race){
   const pos=playerWaterPos(world,p)
   if(pos)activeRacers.push(pos)
  }
  const v=vesselFor(world,p)
  if(!v)continue
  let entry=vesselMap.get(v.key)
  if(!entry){
   entry={...v,members:[p]}
   vesselMap.set(v.key,entry)
  }else{
   entry.members.push(p)
  }
 }
 const vessels=Array.from(vesselMap.values()).filter(v=>v.speed>=v.minSpeed)
 if(!vessels.length)return

 // Cluster underway boats within 400 m into shared groups (union-find).
 const n=vessels.length,parent=Array.from({length:n},(_,i)=>i)
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a}
 const g2=GROUP_RADIUS*GROUP_RADIUS
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const dx=vessels[i].x-vessels[j].x,dz=vessels[i].z-vessels[j].z
  if(dx*dx+dz*dz<=g2)union(i,j)
 }
 const clusters=new Map()
 for(let i=0;i<n;i++){
  const r=find(i)
  let c=clusters.get(r)
  if(!c){c=[];clusters.set(r,c)}
  c.push(vessels[i])
 }

 const enemies=world.w.fleet?.enemies||[]
 const livePos=[]
 for(const m of st.live.values())if(!oddities[m.kind])livePos.push(meetingAt(m,t))
 const c2=CLEAR_RADIUS*CLEAR_RADIUS

 for(const groupVessels of clusters.values()){
  const people=groupVessels.flatMap(v=>v.members)
  const timers=people.map(p=>{
   if(!st.groups.has(p.id))st.groups.set(p.id,{quiet:0,coolUntil:0})
   return st.groups.get(p.id)
  })
  // Guard checks across the whole group.
  let blocked=false,newPlayer=false
  for(const v of groupVessels){
   for(const p of v.members){
    if((st.newUntil.get(p.id)||0)>t){newPlayer=true;break}
    if(p.race||p.down||(t-(p.fightAt||-1e9))<30){blocked=true;break}
   }
   if(newPlayer||blocked)break
   if(refuge(world,v,true)||nearStatic(st.grid,v.x,v.z,CLEAR_RADIUS)){blocked=true;break}
   if(roadThreat(world.w,v)){blocked=true;break}
   for(let i=0;i<enemies.length;i++){
    const e=enemies[i]
    if(e.hp>0&&(e.x-v.x)**2+(e.z-v.z)**2<c2){blocked=true;break}
   }
   if(blocked)break
   for(let i=0;i<activeRacers.length;i++){
    const r=activeRacers[i]
    if((r.x-v.x)**2+(r.z-v.z)**2<c2){blocked=true;break}
   }
   if(blocked)break
  }

  if(newPlayer)continue
  if(blocked){for(const r of timers)r.quiet=0;continue}

  // Already a live meeting near this group? Hold timer until it clears.
  const hasNearMeeting=livePos.some(mp=>groupVessels.some(v=>(mp.x-v.x)**2+(mp.z-v.z)**2<460*460))
  if(hasNearMeeting)continue

  const quiet=min(...timers.map(r=>r.quiet+=dt)),cool=max(...timers.map(r=>r.coolUntil))
  const willing=(key,price)=>people.every(p=>can(p,key,t,price))
  const book=(key,price,delay)=>{
   spend(people,key,t,price)
   for(const r of timers){r.quiet=0;r.coolUntil=t+delay}
  }
  const air=groupVessels.filter(v=>v.isShip&&v.p.ship.lift)
  if(air.length){
   if(quiet>=5&&t>=cool&&willing('shadow',65)&&air.some(v=>shadow(world,v)))book('shadow',65,COOL_MAX)
   continue
  }
  if(quiet>=5&&t>=cool){
   const v=groupVessels.find(q=>q.v>0&&inReeds(world.atlas,q))
   if(v&&st.sea(world.w,v.x,v.z)<=MAX_WAVE){
    const dusk=t%DAY>1190&&t%DAY<1460
    const kind=dusk||fogAt(t,v.x,v.z).inside>.4?'reeds':'fishing',price=kind==='reeds'?65:9
    const where=willing(kind,price)&&setting(world,v,kind)
    if(where&&spawnWaterMeeting(world,v,kind,where)){
     livePos.push({x:where.x0,z:where.z0})
     book(kind,price,COOL_MIN)
     continue
    }
   }
  }
  if(quiet>=5&&t>=cool&&willing('shadow',65)&&groupVessels.some(v=>shadow(world,v))){
   book('shadow',65,COOL_MAX)
   continue
  }
  if(quiet>=18&&quiet-dt<18&&t>=cool){
   let meeting
   for(const v of groupVessels){
    if(st.sea(world.w,v.x,v.z)<=MAX_WAVE&&(meeting=below(world,v,st,willing)))break
   }
   if(meeting){
    livePos.push(meetingAt(meeting,t))
    book(meeting.kind,meeting.kind==='keel'?65:6,COOL_MAX)
    continue
   }
  }
  if(quiet<QUIET_SECONDS||t<cool){
   if(quiet>=20&&people.every(p=>account(p).until<=t)&&max(QUIET_SECONDS-quiet,cool-t)>35){
    const sight=passingSight(world,st,groupVessels[0],t,willing)
    // A small sight never puts off the next real meeting.
    if(sight)spend(people,sight,t,6)
   }
   continue
  }

  // Pick eligible kind (wave height <= 1.2 m unless stormSafe, never twice in a row).
  const lead=groupVessels[0]
  const seaH=st.sea(world.w,lead.x,lead.z)
  if(seaH>MAX_STORM_WAVE)continue
  const night=isMeetingNight(t)
  const kinds=ACTIVE_MEETING_KINDS.filter(k=>{
   if(!willing(k,hazards[k]?60:15))return false
   const def=MEETING_KINDS[k]
   if(seaH>MAX_WAVE&&!def.stormSafe)return false
   if(def.nightOnly&&!night)return false
   if(k==='net'&&st.netAfter>t)return false
   if(hazards[k]&&!inSeason(k,lead,t))return false
   return true
  })
  if(seaH<=MAX_WAVE&&willing('hulk',15))kinds.splice(-1,0,'hulk','hulk','hulk')
  if(seaH<=MAX_WAVE&&willing('diving',9)&&world.atlas.height(lead.x,lead.z)<-11)kinds.splice(-1,0,'diving','diving')
  if(!kinds.length)continue
  // Try randomly chosen kind first; if placement requires shore (sofa) and we are mid-lake, fall back cleanly.
  let chosenKind='',placed=null
  const pool=kinds
  while(pool.length&&!placed){
   const idx=floor(st.rng()*pool.length)
   chosenKind=pool.splice(idx,1)[0]
   placed=chosenKind==='hulk'||chosenKind==='diving'?setting(world,lead,chosenKind):pickPlacement(world,st,lead,chosenKind)
  }
  if(!placed)continue

  const m=spawnWaterMeeting(world,lead,chosenKind,placed)
  if(m){
   if(m.kind==='net')st.netAfter=t+DAY
   livePos.push(meetingAt(m,t))
   book(chosenKind,hazards[chosenKind]?65:15,COOL_MIN+st.rng()*(COOL_MAX-COOL_MIN))
  }
 }
}
