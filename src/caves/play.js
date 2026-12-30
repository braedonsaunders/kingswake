import {caveById,caveNear} from '../../shared/caves/index.js'
import {caveLiftAt} from '../../shared/caves/ground.js'
import {cartPose,liftLevels,liftY} from '../../shared/caves/rails.js'
const {hypot,abs,max}=Math

export function caveLampLit(l,st,now){
 const v=st?.lamps?.[l.id]
 if(v===0)return false
 if(v>0)return v>now
 return l.lit!==false
}

// Nearest interactive cave object (cart, lift, pump, blast door, lamp, find, sign) for E prompt.
export function caveOffer(g,send){
 const q=g.walker
 if(!q||q.row||q.rung||q.ride)return null
 const c=(q.cave&&caveById.get(q.cave))||caveNear(q.x,q.z)
 if(!c)return null
 const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
 const st=g.w?.province?.caves?.[c.id],now=g.w?.time||0
 let best=null,bestD=4.4
 const check=(at,dist,item,vTol=2.4,limit=3.4)=>{
  if(dist<limit&&dist<bestD&&abs(ly-at[1])<vTol){bestD=dist;best={...item,x:c.x+at[0],y:c.y+at[1]+.6,z:c.z+at[2]}}
 }

 for(const rail of c.rails||[]){
  const pose=cartPose(c,rail,st)
  const d=hypot(q.x-pose.x,q.z-pose.z)
  const r0=pose.riders?.[0],r1=pose.riders?.[1]
  const text=!r0?'Board mine cart (driver / brake)':!r1?'Board mine cart (rear seat)':'Mine cart full'
  check([pose.lx,pose.ly,pose.lz],d,{text,go:()=>send('cave',{op:'cart',cave:c.id,id:rail.id})})
 }

 for(const l of c.lifts||[]){
  const dy=liftY(l,st),lvls=liftLevels(l)
  const d=hypot(lx-l.x,lz-l.z)
  if(d<4.6){
   // Check if player is at any landing level.
   const nearLvl=lvls.find(v=>abs(ly-v)<2.0)
   if(nearLvl!==undefined){
    const here=abs(dy-nearLvl)<1.2
    const text=here?'Work winch lift':'Call winch lift here'
    check([l.x,nearLvl,l.z],max(0,d-.9),{text,go:()=>send('cave',{op:'lift',cave:c.id,id:l.id})},2.6,3.8)
   }
  }
 }

 for(const pm of c.pumps||[]){
  const d=hypot(lx-pm.at[0],lz-pm.at[2])
  const on=!!st?.pumps?.[pm.id]
  check(pm.at,d,{text:on?'Shut sump pump valve':(pm.label||'Work sump pump'),go:()=>send('cave',{op:'pump',cave:c.id,id:pm.id})})
 }

 for(const dr of c.doors||[]){
  if(st?.doors?.[dr.id])continue
  const d=hypot(lx-dr.at[0],lz-dr.at[2])
  const burning=st?.fuses?.[dr.id]>now
  const hasPow=(g.p?.goods?.powder||0)>=1
  const text=burning?'Fuse burning · Stand back!':hasPow?(dr.label||'Set powder charge'):'Collapsed seam (needs black powder)'
  check(dr.at,max(0,d-.95),{text,go:()=>send('cave',{op:'door',cave:c.id,id:dr.id})},2.6,3.8)
 }

 for(const th of c.things||[]){
  const d=hypot(lx-th.at[0],lz-th.at[2])
  check(th.at,d,{text:th.label||'Inspect',go:()=>send('cave',{op:'thing',cave:c.id,id:th.id})})
 }

 for(const l of c.lamps||[]){
  if(l.kind==='crystal'||l.kind==='foxfire')continue
  const d=hypot(lx-l.at[0],lz-l.at[2])
  if(d>=3.1)continue
  const needLantern=l.take&&g.p?.tool!=='lantern'&&!g.p?.belt?.includes('lantern')
  const lit=caveLampLit(l,st,now)
  const text=needLantern?'Take spare storm lantern':lit?'Snuff lantern':'Light lantern'
  // Interactive props (crates, strongbox, pump, blast seam, cart, lift) take priority over wall lanterns.
  check(l.at,d+(needLantern?0:1.25),{text,go:()=>send('cave',{op:'lamp',cave:c.id,id:l.id,take:needLantern})},2.4,4.4)
 }

 for(const tx of c.texts||[]){
  const d=hypot(lx-tx.at[0],lz-tx.at[2])
  check(tx.at,d,{text:'Read '+(tx.title||'sign'),go:()=>send('cave',{op:'text',cave:c.id,id:tx.id})})
 }
 return best
}

let lastCartAt=0,lastFwd=9,lastBrake=false
export function caveCartStep(g,q,input,dt,send){
 const cart=q.cart
 if(!cart)return
 const c=caveById.get(cart.cave)
 const rail=c?.rails?.find(r=>r.id===cart.id)
 if(!c||!rail)return
 const st=g.w?.province?.caves?.[c.id]
 const pose=cartPose(c,rail,st)
 const sp=pose.seats[cart.seat]||pose.seats[0]
 const k=1-Math.exp(-16*dt)
 q.x+=(sp.x-q.x)*k;q.y+=(sp.y-q.y)*k;q.z+=(sp.z-q.z)*k;q.cave=c.id
 if(cart.seat===0){
  const fwd=input.fwd>0?1:input.fwd<0?-1:0
  const brake=!!(input.jump||input.fwd<0&&pose.v>.4)
  const now=g.clock||0
  if(brake&&!lastBrake&&pose.v>1.2)g.sound?.emit?.('stone',{at:{x:pose.x,y:pose.y+.3,z:pose.z},rate:1.7,v:Math.min(.8,.3+pose.v*.07)})
  if(fwd!==lastFwd||brake!==lastBrake||now-lastCartAt>.12){
   lastFwd=fwd;lastBrake=brake;lastCartAt=now
   send('cave',{op:'cartInput',cave:c.id,fwd,brake})
  }
 }
}

export function caveLiftTrack(g,q,dt){
 if(!q?.cave||q.cart||q.rung||q.row||q.swim)return
 const c=caveById.get(q.cave)
 if(!c?.lifts?.length)return
 const ly=caveLiftAt(c,q.x,q.y,q.z,g.w?.province)
 if(ly!==null&&abs(ly-q.y)<1.4){
  q.y+=(ly-q.y)*(1-Math.exp(-18*dt))
 }
}

export function caveEvent(g,m,note){
 if(m.op==='callout'){
  const q=g.walker
  if(q&&m.at&&hypot(q.x-m.at.x,q.z-m.at.z)<55){
   note?.(`${m.name}: "${m.text}"`)
   g.sound?.near?.('shout',m.at,q)
  }
 }else if(m.op==='fuse'){
  // The hiss of it is a bed, for as long as it burns. See audioDirector.js.
  g.sound?.emit?.('match',{at:m.at})
 }else if(m.op==='blast'){
  for(const [k,rate,delay,v] of [['cannon-near',.55,0,1],['rockfall',.8,.4,1],['rockfall',.62,1.2,.8]])g.sound?.emit?.(k,{at:m.at,rate,delay,v})
  g.shake=Math.max(g.shake||0,.85)
 }else if(m.op==='pump'){
  g.sound?.emit?.(m.on?'splash':'stone',{at:m.at,v:.7})
 }else if(m.op==='lift'){
  g.sound?.emit?.('creak',{at:m.at,v:.9})
 }
}
