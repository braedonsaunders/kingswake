import {checkStroke} from './digging.js'
import {deposit} from './resources.js'
import {poolAt} from './mineWater.js'
import {square,strokeLow,strokeHigh} from './lakeside.js'

// The same climb works from either end of a shaft. Find the first
// landing beside it with room for both feet and a head. Measure from
// rock again after the next stroke so a ladder can be lengthened.
const directions=[[0,-1],[1,0],[0,1],[-1,0]]
export function shaftLadder(chart,q){
 const [dx,dz]=directions[Math.round(q.yaw*2/Math.PI)&3]
 const wall=chart.ray({x:q.x,y:q.y+1,z:q.z},{x:dx,y:0,z:dz},2.8)
 if(!wall)return
 const x=wall.x-.46*dx,z=wall.z-.46*dz
 const y0=chart.floor(x,q.y,z)
 if(Math.abs(q.y-y0)>.68)return
 const top={x:wall.x+dx*.7,z:wall.z+dz*.7}
 const rim=chart.source.height(top.x,top.z)
 for(let y=y0+1;y<rim+3;y+=.25){
  if(chart.solid(x,y,z))return
  if(chart.solid(top.x,y,top.z))continue
  const y1=chart.floor(top.x,y,top.z)
  if(y1<y0+.95||y1>y+.1||y-y1>.5)continue
  if(chart.solid(top.x,y1+1,top.z)||chart.solid(top.x,y1+1.9,top.z))continue
  if(chart.solid(x,y1+1.9,z)||chart.solid(wall.x,y1+1,z))continue
  return {x,z,y0,y1,top,yaw:Math.atan2(dx,-dz)}
 }
}

export function ladderPlan(chart,v,q){
 const ladder=shaftLadder(chart,q)
 if(!ladder)return 'Face a shaft wall with a landing above'
 const other=v.shafts?.find(l=>Math.hypot(l.x-ladder.x,l.z-ladder.z)<.35&&l.y1>=ladder.y0-.3&&l.y0<=ladder.y1+.3)
 if(other&&other.y0<=ladder.y0+.05&&other.y1>=ladder.y1-.05)return 'The ladder already reaches here'
 const next=other?{...other,y0:Math.min(other.y0,ladder.y0),...ladder.y1>other.y1?{y1:ladder.y1,top:ladder.top}:{}}:ladder
 const old=other?Math.ceil((other.y1-other.y0)/5):0
 const wood=Math.ceil((next.y1-next.y0)/5)-old
 return {other,next,wood}
}

export function fitShaft(chart,v,q,owner,pay){
 const plan=ladderPlan(chart,v,q)
 if(typeof plan==='string')return plan
 const {other,next,wood}=plan
 if(wood&&!pay({wood}))return 'The ladder needs '+wood+' timber'
 if(other)Object.assign(other,next)
 else{
  const list=v.shafts??=[]
  list.push({...next,owner,id:'shaft:'+list.length})
 }
 return 'Ladder fitted · '+Math.round(next.y1-next.y0)+' m'
}

// Track follows a straight level floor. Stop before a corner, a step,
// or a low roof, even when the person laying it cannot see the far end.
export function trackPlan(chart,v,q){
 const [dx,dz]=directions[Math.round(q.yaw*2/Math.PI)&3]
 const {x,y,z}=q
 let length=0
 for(let i=0;i<=32;i++){
  const a=x+dx*i,b=z+dz*i
  if(chart.source.height(a,b)<y+2||Math.abs(chart.floor(a,y,b)-y)>.13)break
  if(v.mineRails?.some(t=>Math.abs(t.y-y)<2&&trackDistance(t,a,b)<1.1))break
  if(v.shafts?.some(t=>y>=t.y0-.5&&y<t.y1+.5&&Math.hypot(a-t.x,b-t.z)<1.3))break
  if(v.mineProps?.some(p=>Math.hypot(p.x-a,p.y-y,p.z-b)<1))break
  if(v.builds.some(o=>Math.abs(o.y-y)<2&&o.kind!=='deck'&&Math.hypot(o.x-a,o.z-b)<2))break
  if([-.55,0,.55].some(w=>[.25,1,2].some(h=>chart.solid(a+w*dz,y+h,b-w*dx))))break
  if(i&&chart.ray({x:a-dx,y:y+1,z:b-dz},{x:dx,y:0,z:dz},1))break
  length=i
 }
 if(length<3)return 'Face at least 3 m of level tunnel'
 const wood=2+Math.ceil(length/4),ore=1+Math.ceil(length/8)
 return {length,wood,ore}
}

export function fitMine(chart,v,q,mode,owner,pay,occupied=()=>false){
 if(mode==='ladder')return fitShaft(chart,v,q,owner,pay)
 const [dx,dz]=directions[Math.round(q.yaw*2/Math.PI)&3]
 if(mode==='hoist'){
  const l=v.shafts?.find(l=>Math.abs(l.y0-q.y)<.6&&Math.hypot(l.x-q.x,l.z-q.z)<1.6&&Math.sin(l.yaw)*dx-Math.cos(l.yaw)*dz>.9)
  if(!l)return 'Face the foot of a shaft ladder'
  if(l.hoist)return 'There is a lift here already'
  if(!pay({wood:5,ore:3,tools:1}))return 'The lift needs 5 timber, 3 iron and a tool'
  l.hoist=true;l.at=l.y0
  return 'Lift ready · Ride with your cargo'
 }
 if(mode==='prop'){
  const x=q.x+dx*1.4,z=q.z+dz*1.4,y=chart.floor(x,q.y,z)
  const top=chart.ray({x,y:y+.1,z},{x:0,y:1,z:0},7)
  if(Math.abs(y-q.y)>.6||!top||top.y<y+1.9||chart.ray({x:q.x,y:q.y+1,z:q.z},{x:dx,y:0,z:dz},1.55))return 'Face a clear spot under the roof'
  if(occupied(x,y,z)||v.mineRails?.some(t=>Math.abs(t.y-y)<2&&trackDistance(t,x,z)<1)
   ||v.shafts?.some(t=>y>=t.y0-.5&&y<t.y1+.5&&Math.hypot(x-t.x,z-t.z)<.9))return 'Leave the passage clear'
  if(v.mineProps?.some(p=>Math.hypot(p.x-x,p.y-y,p.z-z)<1))return 'There is a prop here already'
  if(!pay({wood:2}))return 'A prop needs 2 timber'
  const props=v.mineProps??=[]
  props.push({x,y,z,h:top.y-y,owner})
  return 'Roof propped'
 }
 if(mode!=='track')return
 const plan=trackPlan(chart,v,q)
 if(typeof plan==='string')return plan
 const {x,y,z}=q,{wood,ore,length}=plan
 if(!pay({wood,ore}))return 'Track and cart need '+wood+' timber and '+ore+' iron'
 const tracks=v.mineRails??=[]
 v.railId=(v.railId||0)+1
 tracks.push({x,y,z,dx,dz,length,owner,id:'track:'+v.railId,at:0})
 return 'Cart ready · '+length+' m of track'
}

export function trackDistance(t,x,z){
 const d=Math.max(0,Math.min(t.length,(x-t.x)*t.dx+(z-t.z)*t.dz))
 return Math.hypot(x-t.x-t.dx*d,z-t.z-t.dz*d)
}

// The air in a disused working is still. A shaft rising to daylight
// beside it ventilates the room. The ladder out is always safe.
export const airLimit=45
export function staleAir(chart,v,q){
 if(!q||q.y> -20||q.cave||q.rung||q.swim||q.deck||q.aboard||q.row)return false
 const cuts=chart.map.get(square(q.x,q.z))
 if(!cuts)return false
 for(const e of cuts){
  if(e.discovery!=='book'&&e.discovery!=='working')continue
  if(Math.abs(q.y-e.lo)>2||Math.hypot(e.x-q.x,e.z-q.z)>3.85)continue
  return !v.shafts?.some(s=>s.y0<=e.lo+.5&&Math.hypot(s.x-e.x,s.z-e.z)<6&&s.y1>=chart.source.height(s.x,s.z)-.5)
 }
 return false
}

export function looseRoof(chart,v,q){
 if(q.cave||q.swim||q.rung||q.y+2>chart.source.height(q.x,q.z))return
 const roof=chart.ray({x:q.x,y:q.y+1.7,z:q.z},{x:0,y:1,z:0},5)
 if(!roof||v.mineProps?.some(p=>Math.abs(p.y+p.h-roof.y)<1.5&&Math.hypot(p.x-q.x,p.z-q.z)<4.5))return
 for(const [x,z] of directions)if(chart.ray({x:q.x,y:q.y+1.6,z:q.z},{x,y:0,z},3.2))return
 return roof
}

// Offer to pack only at the builder's own prop or the start of their line.
export function packableMine(v,q,mode,owner){
 const list=mode==='track'?v.mineRails:mode==='prop'?v.mineProps:null
 return list?.find(t=>t.owner===owner&&Math.hypot(t.x-q.x,t.y-q.y,t.z-q.z)<2.25)
}

// Never remove a floor from under somebody who went offline while riding.
export function packMine(v,q,mode,owner,people,refund){
 const track=mode==='track',list=track?v.mineRails:v.mineProps
 const part=packableMine(v,q,mode,owner)
 if(!part)return track?'Stand at the start of your track':'Stand beside your prop'
 if(track&&people.some(p=>p.travel?.rung?.id===part.id))return 'Wait for the rider to step off'
 if(!refund(track?{wood:2+Math.ceil(part.length/4),ore:1+Math.ceil(part.length/8)}:{wood:2}))return 'Make room in your pack first'
 list.splice(list.indexOf(part),1)
 return track?'Track packed':'Prop packed'
}

// Only the mouth of a player-built lift is on the settler's walking
// map. At its foot the rail must actually reach the loading platform.
export function mineRoute(chart,v,b,earth){
 let shaft=false,rail=false,spent=false
 for(const l of v.shafts||[]){
  if(!l.hoist||l.owner!==b.owner||l.y0>=-60||Math.hypot(b.x-l.x,b.z-l.z)>72)continue
  if(Math.abs(l.y1-chart.source.height(l.top.x,l.top.z))>1.2)continue
  shaft=true
  for(const t of v.mineRails||[]){
   if(t.owner!==l.owner||Math.abs(t.y-l.y0)>.45||Math.hypot(t.x-l.x,t.z-l.z)>4)continue
   rail=true
   const feet={x:l.x,y:l.y0,z:l.z}
   if(chart.ray({...feet,y:l.y0+1},{x:t.x-l.x,y:0,z:t.z-l.z},Math.hypot(t.x-l.x,t.z-l.z)))continue
   let clear=true
   for(let i=0;i<=t.length;i++){
    const q={x:t.x+i*t.dx,y:t.y,z:t.z+i*t.dz}
    const pool=poolAt(chart,v.mine,q.x,q.y+.1,q.z)
    if(pool?.level>q.y+.05||staleAir(chart,v,q)||Math.abs(chart.floor(q.x,q.y,q.z)-q.y)>.2||
     chart.solid(q.x,q.y+1.8,q.z)||i%3===0&&looseRoof(chart,v,q)){clear=false;break}
   }
   if(!clear)continue
   const sample=earth&&wallSample(chart,earth,t)
   if(!earth||sample)return {lift:l,track:t,sample}
   spent=true
  }
 }
 return {why:spent?'No ore left beside the track · Lay track along a fresh seam':rail?'Drain, ventilate and prop the track':shaft?'Start a track within 4 m of the lift':'Fit a lift below 60 m within 72 m of the mine'}
}

// A worker reaches only the exposed sides of the rail cutting. A
// physical cut carries the receipt over a save, like a player's blow.
export function wallSample(chart,earth,t){
 for(let i=t.length;i>=0;i--)for(const side of [-1,1]){
  const at={x:t.x+i*t.dx,y:t.y+1,z:t.z+i*t.dz}
  const wall=chart.ray(at,{x:-side*t.dz,y:0,z:side*t.dx},2.45)
  if(!wall)continue
  const {x,y,z}=wall,depth=chart.source.height(x,z)-y
  const sample=deposit(earth,x,y,z,depth)
  if(!sample||!checkStroke({atlas:chart,hit:{x,y,z,r:.08}}).ok)continue
  const cut=chart.map.get(square(x,z))?.find(e=>!e.fill&&strokeLow(e)<y&&strokeHigh(e)>y&&Math.hypot(e.x-x,e.z-z)<e.r+.03)
  if(cut)return {...sample,cut,x,y,z,depth,at:i,side,reach:Math.hypot(x-at.x,z-at.z)}
 }
}

// The server moves an empty cart out and a loaded cart back. A rider
// taking over cancels the run, even if they step off straight away.
export function freightAt(t,time){
 const f=t.freight
 if(!f||time>f.start+f.duration+.5)return t.at
 return f.from+(f.to-f.from)*Math.min(1,Math.max(0,(time-f.start)/f.duration))
}

// A shift has one clock, including the short walk between the two
// platforms. A late arrival sees the same stroke as everyone else.
export function minerAt(t,l,time){
 const c=t.crew
 if(!c||!l||time>c.start+c.duration+.6)return
 const {side,stage}=c,elapsed=time-c.start
 if(stage==='cage')return {x:l.x,y:freightAt(l,time)+.05,z:l.z,a:Math.atan2(l.x-t.x,l.z-t.z)}
 const d=freightAt(t,time),along=Math.atan2(-t.dx,-t.dz)
 const reach=Math.max(.6,Math.min(1.34,c.reach-.96))
 const x=t.x+d*t.dx-side*t.dz*reach,z=t.z+d*t.dz+side*t.dx*reach
 if(stage==='pick'){
  const step=c.aside!==undefined?c.step*Math.max(0,Math.min(1,(time-c.aside)*3,1+(c.wait-time)*3)):0
  return {x:x+t.dx*step,y:t.y,z:z+t.dz*step,a:Math.atan2(side*t.dz,-side*t.dx),pick:c.aside===undefined,step}
 }
 if(stage==='cart')return {x:t.x+d*t.dx,y:t.y+.51,z:t.z+d*t.dz,a:along+(t.freight?.loaded?Math.PI:0),sit:true}
 const out=stage==='out',f=Math.max(0,Math.min(1,elapsed/c.duration)),k=out?f:1-f
 return {x:l.x+(x-l.x)*k,y:t.y,z:l.z+(z-l.z)*k,a:Math.atan2(l.x-x,l.z-z)+(out?0:Math.PI),walk:true}
}
