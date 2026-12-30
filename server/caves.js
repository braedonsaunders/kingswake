import {caves,caveById} from '../shared/caves/index.js'
import {hollow,caveStep,caveDoorSolid} from '../shared/caves/ground.js'
import {railCurve,cartPose,cartDepth,liftLevels,liftY} from '../shared/caves/rails.js'
import {armCaptain,heavy} from '../shared/heavy.js'
import {fighters} from '../shared/combat.js'
import {posture,eyes} from '../shared/posture.js'
import {give} from './goods.js'
import {holdTool} from '../shared/kit.js'
import {DAY} from '../shared/skies.js'
const {hypot,abs,min,max,sin,cos,atan2,sign}=Math

export const caveState=(world,id)=>{
 const book=world.w.province.caves??={}
 const st=book[id]??={}
 st.lamps??={};st.taken??={};st.doors??={};st.fuses??={};st.pumps??={};st.lifts??={};st.carts??={}
 return book[id]=st
}
export function caveLampLit(l,st,now){
 const v=st?.lamps?.[l.id]
 if(v===0)return false
 if(v>0)return v>now
 return l.lit!==false
}
const near=(c,q,at,r=3.4)=>{
 const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
 return hypot(lx-at[0],lz-at[2])<r&&abs(ly-at[1])<2.6
}
function alertCaveGang(world,c,at,radius,pId,say=true){
 const w=world.w.province,now=world.w.time,group='cave:'+c.id,vSpan=radius>25?14:6
 let shouted=false
 for(const e of w.enemies||[]){
  if(e.group!==group||e.hp<=0)continue
  if(hypot(e.x-at.x,e.z-at.z)>radius||abs(e.y-at.y)>vSpan)continue
  e.target=pId||e.target;e.alert=max(e.alert||0,now+14);e.sore=now+14;e.lamp=false
  if(say&&!shouted&&!(e.calledAt>now-8)){
   shouted=true;e.calledAt=now
   const text=e.lines?.alert?.[0]||'Sound off! Someone is in the mine!'
   world.emit({type:'cave',op:'callout',cave:c.id,enemy:e.id,name:e.name,text,at:{x:e.x,y:e.y+1.6,z:e.z}})
  }
 }
}
function dismountCart(world,p,c,rail,st){
 const q=p.travel,rec=st.carts[rail.id]
 if(rec?.riders){
  for(let i=0;i<rec.riders.length;i++)if(rec.riders[i]===p.id)rec.riders[i]=0
  if(!rec.riders[0]){rec.fwd=0;rec.brake=true}
 }
 if(q){
  const pose=cartPose(c,rail,st)
  // Step cleanly beside or behind the cart onto solid mine floor.
  const opts=[[pose.tz,-pose.tx],[-pose.tz,pose.tx],[-pose.tx*1.45,-pose.tz*1.45],[pose.tx*1.45,pose.tz*1.45]]
  for(const [ox,oz] of opts){
   const tx=pose.x+ox*1.15,tz=pose.z+oz*1.15
   const s=hollow(tx,pose.y+.4,tz,1.0)
   if(s){
    const probe={...q,x:pose.x,y:pose.y+.1,z:pose.z,cart:null}
    if(caveStep(probe,tx,tz,s,world.w.province)){
     Object.assign(q,{x:probe.x,y:probe.y,z:probe.z,cave:c.id,cart:null,swim:false,pool:0,depth:0})
     return
    }
   }
  }
  q.cart=null
 }
}
export function caveAction(world,p,a){
 const q=p.travel
 if(!q||p.hp<=0||p.down||p.flight)return
 const c=caveById.get(a.cave||q.cave||q.cart?.cave)
 if(!c)return
 const st=caveState(world,c.id),now=world.w.time
 const notify=(text,sound='')=>world.msg(text,sound,p.id)

 if(a.op==='lamp'){
  const l=(c.lamps||[]).find(o=>o.id===a.id&&o.kind!=='crystal'&&o.kind!=='foxfire')
  if(!l||!near(c,q,l.at,3.6))return
  if(l.take&&(a.take||p.tool!=='lantern'&&!p.belt?.includes('lantern'))){
   p.belt??=['axe','pick','shovel','sword','hammer',null,null,'lantern']
   if(!p.belt.includes('lantern')){
    const slot=p.belt.indexOf(null)
    p.belt[slot>=0?slot:p.belt.length-1]='lantern'
   }
   holdTool(p,'lantern')
   p.lamp=max(p.lamp||0,now+240)
   st.lamps[l.id]=now+DAY
   return notify('Took a spare storm lantern.','lantern')
  }
  const lit=caveLampLit(l,st,now)
  st.lamps[l.id]=lit?0:now+DAY
  return notify(lit?'Snuffed the lantern.':'Lit the lantern. It will burn through the day.','lantern')
 }

 if(a.op==='thing'){
  const th=(c.things||[]).find(o=>o.id===a.id)
  if(!th||!near(c,q,th.at,3.6))return
  const key=c.id+'.'+th.id
  p.caveFinds??={}
  const already=th.once==='world'||th.once==='cycle'?!!st.taken[th.id]:th.once==='player'?!!p.caveFinds[key]:false
  if(!already&&th.give){
   give(p,th.give)
   if(th.once==='world'||th.once==='cycle')st.taken[th.id]=now
   else if(th.once==='player')p.caveFinds[key]=now
   world.emit({type:'cave',op:'thing',cave:c.id,id:th.id,by:p.id,only:p.id,text:th.text,give:th.give})
   const parts=[]
   if(th.give.gold)parts.push(`+${th.give.gold} crowns`)
   if(th.give.ore)parts.push(`+${th.give.ore} ore`)
   if(th.give.powder)parts.push(`+${th.give.powder} powder`)
   if(th.give.shot)parts.push(`+${th.give.shot} shot`)
   const bonus=parts.length?` (${parts.join(', ')})`:''
   return notify((th.text||th.label)+bonus,'chest')
  }
  return notify(th.text||'Nothing left inside.','page')
 }

 if(a.op==='text'){
  const tx=(c.texts||[]).find(o=>o.id===a.id)
  if(!tx||!near(c,q,tx.at,4.0))return
  return notify(tx.text||'','page')
 }

 if(a.op==='pump'){
  const pm=(c.pumps||[]).find(o=>o.id===a.id)
  if(!pm||!near(c,q,pm.at,3.6))return
  const on=!st.pumps[pm.id]
  st.pumps[pm.id]=on?now:0
  world.emit({type:'cave',op:'pump',cave:c.id,id:pm.id,on,at:{x:c.x+pm.at[0],y:c.y+pm.at[1],z:c.z+pm.at[2]}})
  if(on)alertCaveGang(world,c,{x:c.x+pm.at[0],y:c.y+pm.at[1],z:c.z+pm.at[2]},12,p.id,false)
  return notify(on?'Worked the brass sump pump · The flooded west gallery is draining.':'Shut the sump valve · Water will seep back in.','splash')
 }

 if(a.op==='door'){
  const d=(c.doors||[]).find(o=>o.id===a.id)
  if(!d||!near(c,q,d.at,4.2))return
  if(st.doors[d.id])return notify('The seam is already blown open.')
  if(st.fuses[d.id]>now)return notify('Fuse is already burning! Stand back!')
  if(d.need==='powder'){
   if((p.goods?.powder||0)<1)return notify('You need black powder to blast this wall (check the upper magazine).')
   p.goods.powder-=1
  }
  st.fuses[d.id]=now+3.2
  world.emit({type:'cave',op:'fuse',cave:c.id,id:d.id,at:{x:c.x+d.at[0],y:c.y+d.at[1]+1,z:c.z+d.at[2]}})
  return world.msg('Powder charge lit on the collapsed seam · Stand back!','spark')
 }

 if(a.op==='lift'){
  const l=(c.lifts||[]).find(o=>o.id===a.id)
  if(!l)return
  const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
  if(hypot(lx-l.x,lz-l.z)>5.2)return
  const lvls=liftLevels(l)
  const rec=st.lifts[l.id]??={y:liftY(l,st),target:liftY(l,st),dir:-1}
  // Nearest stop to the player's current elevation.
  let myLvl=lvls[0],bestD=Infinity
  for(const y of lvls){const dd=abs(ly-y);if(dd<bestD){bestD=dd;myLvl=y}}
  if(Number.isFinite(a.level)&&lvls.some(v=>abs(v-a.level)<.3)){
   rec.target=lvls.find(v=>abs(v-a.level)<.3)
  }else if(abs(rec.y-myLvl)>1.4){
   // Call the lift to the player's landing.
   rec.target=myLvl
  }else{
   // Standing on/at the lift: cycle to the next level in current direction.
   const idx=lvls.reduce((bi,v,i)=>abs(v-rec.y)<abs(lvls[bi]-rec.y)?i:bi,0)
   let nextIdx=idx+(rec.dir||-1)
   if(nextIdx<0||nextIdx>=lvls.length){rec.dir=-(rec.dir||-1);nextIdx=idx+rec.dir}
   rec.target=lvls[max(0,min(lvls.length-1,nextIdx))]
  }
  world.emit({type:'cave',op:'lift',cave:c.id,id:l.id,target:rec.target,at:{x:c.x+l.x,y:c.y+rec.y,z:c.z+l.z}})
  alertCaveGang(world,c,{x:c.x+l.x,y:c.y+rec.y,z:c.z+l.z},15,p.id,false)
  const lvlNum=lvls.length-lvls.indexOf(rec.target)
  return notify(`Winch engaged · Moving cage to Level ${lvlNum}.`)
 }

 if(a.op==='cart'){
  const rail=(c.rails||[]).find(o=>o.id===a.id)
  if(!rail)return
  const rec=st.carts[rail.id]??={s:rail.cart?.at??1.5,v:0,brake:true,riders:[0,0],fwd:0}
  if(q.cart?.cave===c.id&&q.cart?.id===rail.id){
   dismountCart(world,p,c,rail,st)
   return notify('Stepped out of the mine cart.')
  }
  if(q.cart||q.row||q.rung||q.ride)return
  const pose=cartPose(c,rail,st)
  if(hypot(q.x-pose.x,q.z-pose.z)>3.8||abs(q.y-pose.y)>2.5)return
  // Purge stale riders.
  for(let i=0;i<2;i++)if(rec.riders[i]&&!world.active.get(rec.riders[i])?.travel?.cart)rec.riders[i]=0
  const maxSeats=rail.cart?.seats||2
  let seat=-1
  for(let i=0;i<maxSeats;i++)if(!rec.riders[i]){seat=i;break}
  if(seat<0)return notify('The mine cart is full.')
  rec.riders[seat]=p.id
  if(seat===0){rec.brake=false;rec.fwd=0}
  const sp=pose.seats[seat]
  Object.assign(q,{x:sp.x,y:sp.y,z:sp.z,cave:c.id,swim:false,pool:0,depth:0,cart:{cave:c.id,id:rail.id,seat}})
  return notify(seat===0?'Boarded the mine cart (brake seat) · W push, S/Space brake, E step out.':'Boarded the rear seat of the mine cart · E to step out.')
 }

 if(a.op==='cartInput'){
  if(!q.cart||q.cart.cave!==c.id||q.cart.seat!==0)return
  const rec=st.carts[q.cart.id]
  if(!rec)return
  rec.fwd=max(-1,min(1,Number(a.fwd)||0))
  rec.brake=!!a.brake
 }
}

function spawnCaveGang(world,c,st){
 const w=world.w.province,group='cave:'+c.id
 w.enemies=w.enemies.filter(e=>e.group!==group)
 for(let i=0;i<(c.people||[]).length;i++){
  const def=c.people[i]
  const wx=c.x+def.at[0],wz=c.z+def.at[2],wy=c.y+def.at[1]
  const sp=hollow(wx,wy,wz,1.2)
  const y=sp?sp.lo:wy
  const base=fighters[def.kind]||fighters.bandit
  const e={
   id:++w.serial,wild:true,cave:c.id,group,caveId:def.id,index:i,
   kind:def.kind||'bandit',name:def.name||base.name,
   x:wx,y,z:wz,angle:0,walk:0,wind:0,next:world.w.time+.8,beat:i%3,
   hp:def.hp||base.hp,full:def.hp||base.hp,gun:base.gun,
   hasLamp:!!def.lamp,lamp:!!def.lamp,
   patrol:(def.patrol||[def.at]).map(pt=>({x:c.x+pt[0],y:c.y+pt[1],z:c.z+pt[2]})),
   leg:0,lines:def.lines||{}
  }
  if(def.heavy){
   armCaptain(e,def.heavy)
   e.leader=true
  }
  w.enemies.push(e)
 }
 st.spawned=true;st.clearedAt=0;st.cycle=(st.cycle||0)+1
}

// Move an enemy horizontally inside a cave using shared SDF floor & door collision.
function stepCaveEnemy(e,dx,dz,w,steer=false){
 const tx=e.x+dx,tz=e.z+dz
 const s=hollow(tx,e.y,tz,.72)
 if(!s)return false
 const probe={x:e.x,y:e.y,z:e.z,cave:e.cave,posture:0,swim:false,depth:0}
 if(!caveStep(probe,tx,tz,s,w)||probe.swim){
  if(steer&&s.c.rails)for(const rail of s.c.rails){
   if(!rail.cart)continue
   const pose=cartPose(s.c,rail,w.caves?.[s.c.id])
   if(cartDepth(pose,tx,e.y,tz)<=0)continue
   // Sidestep at an end, then follow the long side until clear of the tub.
   const {tx:u,tz:v}=pose,side=(e.x-pose.x)*v-(e.z-pose.z)*u
   const along=Math.abs(side)>=.86*hypot(u,v),speed=hypot(dx,dz)
   const step=speed*(along?sign(dx*u+dz*v):sign(side)||1)
   return step!==0&&stepCaveEnemy(e,(along?u:v)*step,(along?v:-u)*step,w)
  }
  return false
 }
 e.x=probe.x;e.y=probe.y;e.z=probe.z;e.walk=1
 return true
}

// Called every combat tick for each living enemy with e.cave set.
export function tickCaveEnemy(game,e,players,{duel,visible}){
 const {w}=game,now=w.time
 const c=caveById.get(e.cave)
 if(!c)return
 e.walk=0;e.guard=false
 // Apply knockback safely inside the cave.
 if(hypot(e.pushX||0,e.pushZ||0)>.012){
  stepCaveEnemy(e,e.pushX*.58,e.pushZ*.58,w)
  e.pushX*=.42;e.pushZ*=.42
 }
 if(now<e.stun)return
 const inMine=players.filter(p=>p.hp>0&&!p.down&&(p.cave===c.id||hypot(p.x-e.x,p.z-e.z)<16))
 let target=inMine.find(p=>p.id===e.target)
 if(target&&(now>e.alert||hypot(target.x-e.x,target.z-e.z)>40||abs(target.y-e.y)>12)){
  e.target=0;e.wind=0;target=null
 }

 // Sentry detection: sight cone (affected by player lantern & crouch) + hearing (steps/shots/cuts).
 if(!target){
  e.lamp=!!e.hasLamp
  for(const p of inMine){
   const dx=p.x-e.x,dz=p.z-e.z,d=hypot(dx,dz),dy=abs(p.y-e.y)
   if(d>36||dy>7)continue
   const low=posture(p)
   let heard=false
   if(p.gunAt>now-1.6&&d<36)heard=true
   else if(p.cutAt>now-.6&&d<10&&dy<3.5)heard=true
   else if(d<1.8&&dy<2.5)heard=true
   else if(p.moving>now-.4&&d<[8.2,2.6,.9][low]&&dy<3.5)heard=true
   let seen=false
   if(!heard){
    const reach=22*[1,.62,.35][low]*(p.tool==='lantern'?1.15:.48)
    const dot=(e.x-p.x)*sin(e.angle)+(e.z-p.z)*cos(e.angle)
    if(d<reach&&dot>.32*d&&visible(game,e,p))seen=true
   }
   if(heard||seen){
    target=p
    e.target=p.id;e.alert=now+13;e.sore=now+13;e.lamp=false
    e.next=max(e.next||0,now+.55)
    // Callout alerts nearby gang members on the same/adjacent level!
    if(!(e.calledAt>now-9)){
     e.calledAt=now
     const text=e.lines?.alert?.[0]||'Intruder!'
     game.world?.emit({type:'cave',op:'callout',cave:c.id,enemy:e.id,name:e.name,text,at:{x:e.x,y:e.y+1.6,z:e.z}})
     for(const o of w.enemies){
      if(o!==e&&o.group===e.group&&o.hp>0&&!o.target&&hypot(o.x-e.x,o.z-e.z)<18&&abs(o.y-e.y)<5.5){
       o.target=p.id;o.alert=now+12;o.sore=now+12;o.lamp=false;o.next=max(o.next||0,now+1.0)
      }
     }
    }
    break
   }
  }
 }

 // Patrol smoothly when unalerted.
 if(!target){
  const pts=e.patrol
  if(!pts?.length)return
  const dest=pts[e.leg%pts.length]
  const dx=dest.x-e.x,dz=dest.z-e.z,d=hypot(dx,dz)
  if(d>.45){
   e.angle=atan2(-dx,-dz)
   const rate=min(d,1.25*.1)/d
   if(!stepCaveEnemy(e,dx*rate,dz*rate,w,true))e.leg=(e.leg+1)%pts.length
  }else{
   e.wait??=now+2.2
   e.angle+=.04*sin(now*1.3+e.index)
   if(now>=e.wait){e.leg=(e.leg+1)%pts.length;e.wait=null}
  }
  return
 }

 // Active combat: reuse Kingswake's full duel() engine on cave floors!
 e.lamp=false
 const d=hypot(target.x-e.x,target.z-e.z),same=abs(target.y-e.y)<4.5
 if(same&&visible(game,e,target))e.alert=now+9
 const chase=speed=>{
  const dx=target.x-e.x,dz=target.z-e.z,len=hypot(dx,dz)||1,step=min(len,speed*.1)/len
  e.angle=atan2(-dx,-dz)
  if(!stepCaveEnemy(e,dx*step,dz*step,w,true)){
   // Try sliding around a pillar or timber corner.
   const px=-dz*step,pz=dx*step
   if(!stepCaveEnemy(e,px,pz,w))stepCaveEnemy(e,-px,-pz,w)
  }
 }
 const shift=(sx,sz)=>{stepCaveEnemy(e,sx,sz,w)}
 duel(game,e,target,{gap:d,same,chase,shift})
}

export function tickCaves(world){
 const w=world.w.province,now=world.w.time,dt=.1
 const active=[...world.active.values()]
 for(const c of caves){
  const nearPlayers=active.filter(p=>p.travel&&hypot(p.travel.x-c.x,p.travel.z-c.z)<145)
  const book=w.caves
  const st=book?.[c.id]

  // 1. Spawn / Clear / Multi-Day Respawn for caves with gangs.
  if(c.people?.length){
   const s=st||nearPlayers.length?caveState(world,c.id):null
   if(s){
    const group='cave:'+c.id
    const living=(w.enemies||[]).filter(e=>e.group===group&&e.hp>0)
    if(s.spawned&&!living.length&&!s.clearedAt){
     s.clearedAt=now;s.respawnAt=now+3*DAY
     for(const p of nearPlayers)if(p.travel?.cave===c.id)world.msg(`${c.name} cleared · The gang will take days to regroup.`,'toll',p.id)
    }
    if(s.respawnAt>0&&now>=s.respawnAt&&!nearPlayers.length){
     w.enemies=(w.enemies||[]).filter(e=>e.group!==group)
     s.spawned=false;s.clearedAt=0;s.respawnAt=0
     s.doors={};s.fuses={};s.pumps={};s.taken={};s.carts={}
    }else if(!s.spawned&&!(s.respawnAt>now)&&nearPlayers.some(p=>hypot(p.travel.x-c.x,p.travel.z-c.z)<115)){
     spawnCaveGang(world,c,s)
    }
   }
  }
  if(!st)continue

  // 2. Expire lit lamps after 1 game day.
  if(Math.floor(now*10)%150===0&&st.lamps){
   for(const k in st.lamps)if(st.lamps[k]>0&&st.lamps[k]<=now)delete st.lamps[k]
  }

  // 3. Powder fuses & blastable rock walls.
  for(const d of c.doors||[]){
   const fuse=st.fuses?.[d.id]
   if(fuse&&now>=fuse){
    delete st.fuses[d.id]
    st.doors[d.id]=now
    const at={x:c.x+d.at[0],y:c.y+d.at[1]+1.2,z:c.z+d.at[2]}
    world.emit({type:'cave',op:'blast',cave:c.id,id:d.id,at})
    world.msg('BOOM! The collapsed ore seam is blown open.','blast')
    alertCaveGang(world,c,at,38,nearPlayers[0]?.id||0,true)
   }
  }

  // 4. Winch lifts: move smoothly toward target and carry standing riders.
  for(const l of c.lifts||[]){
   const rec=st.lifts?.[l.id]
   if(!rec||!Number.isFinite(rec.target))continue
   const diff=rec.target-rec.y
   if(abs(diff)<.02){rec.y=rec.target;continue}
   const prevY=rec.y,step=sign(diff)*min(abs(diff),2.6*dt)
   rec.y+=step
   const hw=(l.w||2.8)*.5+.15,hd=(l.d||2.8)*.5+.15
   for(const p of nearPlayers){
    const q=p.travel
    if(!q||q.cart||q.rung)continue
    const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
    if(abs(lx-l.x)<=hw&&abs(lz-l.z)<=hd&&abs(ly-prevY)<1.1){
     q.y=c.y+rec.y;q.cave=c.id
    }
   }
  }

  // 5. Mine carts: spline physics with slope gravity, brake, and 2-seat sync.
  for(const rail of c.rails||[]){
   const rec=st.carts?.[rail.id]
   if(!rec)continue
   const curve=railCurve(rail)
   // Validate active riders.
   let hasRider=false
   for(let i=0;i<2;i++){
    const id=rec.riders?.[i]
    if(!id)continue
    const pl=world.active.get(id)
    if(!pl||pl.hp<=0||pl.down||pl.travel?.cart?.cave!==c.id||pl.travel?.cart?.id!==rail.id){
     rec.riders[i]=0
    }else hasRider=true
   }
   if(!rec.riders?.[0]){rec.fwd=0;if(!hasRider)rec.brake=true}
   const p0=curve.at(rec.s)
   // Gravity pulls downhill (negative ty = going down along +s -> accelerates +v).
   let acc=-9.2*p0.grade+(rec.fwd||0)*(rec.fwd>0?5.0:3.6)
   let v=(rec.v||0)+acc*dt
   if(rec.brake){
    const br=12.5*dt
    v=abs(v)<=br?0:v-sign(v)*br
   }else{
    v*=Math.exp(-.52*dt)
   }
   v=max(-6.5,min(9.2,v))
   let s=rec.s+v*dt
   if(s<.4){s=.4;v=0}
   if(s>curve.len-.4){s=curve.len-.4;v=0}
   const old=rec.s
   rec.s=s
   let pose=cartPose(c,rail,st)
   if(old!==s){
    const inWay=q=>q.cave===c.id&&cartDepth(pose,q.x,q.y,q.z)>0
    // Guards hear the wheels coming. Step off the track before the cart
    // arrives, or stop the cart if the shoulder is blocked.
    for(const e of w.enemies||[]){
     if(e.hp<=0||e.cave!==c.id)continue
     const dx=e.x-pose.x,dz=e.z-pose.z,side=dx*pose.tz-dz*pose.tx
     const along=(dx*pose.tx+dz*pose.tz)*sign(v)
     if(along>0&&along<4&&abs(side)<1.15&&abs(e.y-pose.y)<1.8){
      const step=(sign(side)||1)*.34
      stepCaveEnemy(e,pose.tz*step,-pose.tx*step,w)
     }
    }
    if(nearPlayers.some(p=>!p.travel.cart&&inWay(p.travel))||w.enemies?.some(e=>e.hp>0&&inWay(e))){
     rec.s=old;v=0
     pose=cartPose(c,rail,st)
    }
   }
   rec.v=abs(v)<.03&&!rec.fwd?0:v
   for(let i=0;i<2;i++){
    const id=rec.riders?.[i]
    if(!id)continue
    const pl=world.active.get(id)
    if(pl?.travel){
     const sp=pose.seats[i]
     pl.travel.x=sp.x;pl.travel.y=sp.y;pl.travel.z=sp.z;pl.travel.cave=c.id
    }
   }
   if(abs(rec.v)>2.0&&Math.floor(now*10)%10===0){
    alertCaveGang(world,c,pose,16,rec.riders?.[0]||0,false)
   }
  }
 }
}
