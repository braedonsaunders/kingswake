import {houseGround,houseWall,archWall} from './watchPlaces.js'
import {shellTop,carryId} from './longCarry.js'
import {mawGap,granite,timber,ringPost,ringFloor,ringClear,ringLevel} from './greatBeasts.js'
import {cliffGap} from './cliffs.js'
import {trackDistance} from './mineWorks.js'
import {poolAt} from './mineWater.js'
import {reserveAt} from './reserves.js'
import {hulls} from './navy.js'
import {swimsIntoSkiff} from './skiffHull.js'
import {vergeBlocked} from './roadVerge.js'
import {bridgeTime,bridgeClock} from './bridgePlan.js'
import {air,hollow,caveStep,caveLiftAt} from './caves/ground.js'
import {caveNear,caveCutAt} from './caves/index.js'
import {easternLimit} from './mattawa.js'
import {inReach,shelfHeight} from './chaudiere.js'
import {underfoot} from './icebound.js'
import {iceHeight,bearingIce,previewing} from './ice.js'
import {stature,posture} from './posture.js'
import {isPen} from './pens.js'
import {inside,plans,size,structureCollision,distance} from './rules.js'
import {supportsStilts,footing,floorAt,approachFloor,doorway} from './foundation.js'
import {jettyBox,airOf,gapOf,hasDoor,isPier,climb} from './works.js'
import {pieces,pieceError} from './carpentry.js'
import {nearbyGrove,bulk} from './grove.js'
import {bushNear} from './forestThings.js'
import {locked} from './shops.js'
import {tuck} from './leap.js'
import {climbs,topsAt,rockTop} from './tops.js'
import {mayStand} from './standing.js'
import {district} from './streets.js'
import {camps} from './marches.js'
import {raftFloor,millBlocked} from './millwright.js'
import {bridgeFloor} from './outlaws.js'
import {coves} from './anchorages.js'
import {campObstacle} from './combat.js'
import {siteAt,siteFloor,siteOver,siteBlocked,siteDrawn,siteCleared,rideFloatingSite,bigCutBank,cutWarning} from './sites.js'
import {syncMovingSiteRide} from './movingSites.js'
import {holdError} from './holds.js'
import {hung,wallError} from './torches.js'
export const fittings=['lamp','gardenBench','torch']
import {farmBlocked,farmFloor,homeNear} from './farms.js'
import {roadFloor,roadBlocked,rideBridge} from './roads.js'
import {bodyBlocked,bodyFloor} from './bodies.js'

export const square=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*16384
const neighbours=[[-1,0],[0,-1],[1,0],[0,1]]
const editsAt=(map,x,z)=>map.get(square(x,z))
// The bottom and the top of a stroke. Most are balls. The Grade leaves a column.
export const strokeLow=e=>e.lo??(!e.fill&&Number.isFinite(e.level)?Math.max(e.y-e.r,e.level):e.y-e.r)
export const strokeHigh=e=>e.hi??e.y+e.r
// Beyond this from its rim a stroke no longer counts.
export const HALO=1.35
// Floors need the full column. A point query only needs the strokes
// in its eight metres of rock, in the original order, with a halo.
export const bandHeight=8
const layer=(key,i)=>key+i*4294967296
const bottomAt=(e,x,z)=>e.dx===undefined?e.lo:e.y+e.dx*(x-e.x)+e.dz*(z-e.z)
const patch=(x,z)=>Math.floor(x/2)+Math.floor(z/2)*131072

// A survey must not move the floor under a house or close the top of
// a shaft. Freeze the whole footprint and an approach to every door.
// The same anonymous rectangles are used on both sides of the wire.
const walkUp=5,blend=12
export function stampGround(chart,o){
 if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.z))return
 const v=chart.surveyAt?.(o.x,o.z)||0
 if(v)o.survey=v
 else delete o.survey
}

// What is planted in the ground, each with the rectangle it stands on.
function planted(land,earth,hold){
 for(const b of land.builds){
  const [w,d]=plans[b.kind]?size(b):[2,2]
  let box
  if(isPier(b.kind))box=jettyBox(b)
  if(b.stage){
   const [x,z,a,len]=b.stage,X=x+Math.sin(a)*(len+2),Z=z+Math.cos(a)*(len+2)
   box={x0:Math.min(b.x-w/2,x-3,X-3),x1:Math.max(b.x+w/2,x+3,X+3),z0:Math.min(b.z-d/2,z-3,Z-3),z1:Math.max(b.z+d/2,z+3,Z+3)}
  }
  hold(b,w/2,d/2,box)
 }
 for(const e of earth)hold(e,e.r+HALO)
 for(const set of [land.graves,land.buoys,land.chests,land.crops,land.camps,land.slips])if(set)for(const item of Object.values(set))hold(item,1)
}
// The footprint with room to walk up to it.
function footprint(o,dx=0,dz=dx,box){
 if(!Number.isFinite(o?.x)||!Number.isFinite(o.z))return
 const {x0=o.x-dx,x1=o.x+dx,z0=o.z-dz,z1=o.z+dz}=box||{}
 return [x0-walkUp,z0-walkUp,x1+walkUp,z1+walkUp]
}
export function oldGround(chart,land,people,earth,previous=[]){
 const boxes=previous.slice(),seen=new Set(boxes.map(b=>b.slice(0,4).join()))
 if(!chart.surveyAt||!chart.heightBeforeSurvey)return boxes
 function hold(o,dx,dz,box){
  const b=footprint(o,dx,dz,box)
  if(!b)return
  const v=o.survey||0
  if(v>=chart.surveyVersion)return
  const key=b.join()
  if(seen.has(key))return
  seen.add(key)
  // A long wharf can start on one survey and end on the next.
  for(let x=b[0];x<b[2]+8;x+=8)for(let z=b[1];z<b[3]+8;z+=8){
   if(chart.surveyAt(Math.min(x,b[2]),Math.min(z,b[3]))<=v)continue
   boxes.push(b)
   return
  }
 }
 planted(land,earth,hold)
 for(const p of Object.values(people)){
  hold(p.travel)
  for(const ship of [p.own||p.ship,...p.ships||[]]){
   if(!ship||ship.eta||ship.active&&!ship.anchor&&!ship.waiting)continue
   const {L=22,B=6}=hulls[ship.hull]||{},c=Math.abs(Math.cos(ship.yaw||0)),s=Math.abs(Math.sin(ship.yaw||0))
   hold(ship,(L*s+B*c)/2,(L*c+B*s)/2)
  }
 }
 return boxes
}

// Where the old ground stands metres off the new, the way down to it is
// longer, so that a change of height makes a slope and never a wall. A box
// that needs more than the usual twelve metres carries its own width.
export function widened(chart,then,box){
 const [x0,z0,x1,z1]=box
 let most=0
 for(const m of [0,blend]){
  const at=(x,z)=>{most=Math.max(most,Math.abs(chart.height(x,z)-then(x,z)))}
  for(let x=x0-m;x<x1+m;x+=4){at(x,z0-m);at(x,z1+m)}
  for(let z=z0-m;z<z1+m;z+=4){at(x0-m,z);at(x1+m,z)}
 }
 const wide=Math.min(48,Math.ceil(most*5))
 return wide>blend?[x0,z0,x1,z1,wide]:box
}

// Laser heights came to all the land at once. Whatever was planted before
// keeps the ground it was planted in, wherever that ground has moved.
export function laserGround(chart,land,earth){
 return shifted(chart,chart.heightBeforeLaser,land,earth)
}
// And then the raw returns gave the rock its edges and the lake its shore.
export function cragGround(chart,land,earth){
 return shifted(chart,chart.heightBeforeCrags,land,earth)
}
function shifted(chart,then,land,earth){
 const boxes=[],seen=new Set()
 if(!then)return boxes
 const moved=(x,z)=>Math.abs(chart.height(x,z)-then(x,z))>.2
 planted(land,earth,(o,dx,dz,box)=>{
  const b=footprint(o,dx,dz,box)
  if(!b||seen.has(b.join()))return
  seen.add(b.join())
  for(let x=b[0];x<b[2]+4;x+=4)for(let z=b[1];z<b[3]+4;z+=4){
   if(!moved(Math.min(x,b[2]),Math.min(z,b[3])))continue
   boxes.push(widened(chart,then,b))
   return
  }
 })
 return boxes
}

// The boxes of an older survey lie over those of a later one, since what
// stood before both must have the older ground.
export function retainedGround(base,boxes,laser,crags){
 const layers=[[crags,base.heightBeforeCrags],[laser,base.heightBeforeLaser],[boxes,base.heightBeforeSurvey]].filter(([list,then])=>list?.length&&then).map(([list,then])=>{
  const cells=new Map()
  for(const b of list){
   const [x0,z0,x1,z1,wide=blend]=b
   for(let i=Math.floor((x0-wide)/16);i<=Math.floor((x1+wide)/16);i++)for(let j=Math.floor((z0-wide)/16);j<=Math.floor((z1+wide)/16);j++){
    const key=square(i*16,j*16)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(b)
   }
  }
  return {cells,then}
 })
 if(!layers.length)return base
 // Distance to the union, never a sum of weights. Two neighbours and
 // the path between their doors stay on one unbroken piece of ground.
 const protect=sample=>(x,z)=>{
  const key=square(x,z)
  let h
  for(const {cells,then} of layers){
   const list=cells.get(key)
   if(!list)continue
   let t=1
   for(const [x0,z0,x1,z1,wide=blend] of list){
    const dx=Math.max(0,x0-x,x-x1),dz=Math.max(0,z0-z,z-z1),d=dx*dx+dz*dz
    if(d<t*t*wide*wide)t=Math.sqrt(d)/wide
   }
   if(t>=1)continue
   const old=then(x,z)
   h=t?old+((h??sample(x,z))-old)*t*t*(3-2*t):old
  }
  return h??sample(x,z)
 }
 // A new crown beside a door can block the path even if the sill
 // stayed put. Leave 1.5 m of the protected approach clear of trunks.
 function treeFree(x,z){
  const key=square(x,z),pad=walkUp-1.5
  for(const {cells} of layers){
   const list=cells.get(key)
   if(list)for(const [x0,z0,x1,z1] of list)if(x>=x0+pad&&x<=x1-pad&&z>=z0+pad&&z<=z1-pad)return true
  }
  return false
 }
 return {...base,treeFree,height:protect(base.height),fast:protect(base.fast||base.height)}
}

export function realmLand(base,history=[],boxes,laser,crags){
 const chart=retainedGround(base,boxes,laser,crags)
 const map=new Map(),flooded=new Map(),local=new Map(),bands=new Map()
 const numbers=new WeakMap()
 let version=0
 function apply(e,index=version){
  numbers.set(e,index)
  const r=e.r+2
  for(let i=Math.floor((e.x-r)/16);i<=Math.floor((e.x+r)/16);i++)
   for(let j=Math.floor((e.z-r)/16);j<=Math.floor((e.z+r)/16);j++){
    const key=i+j*16384
    if(!map.has(key))map.set(key,[])
    map.get(key).push(e)
   }
  // Once more in squares of 2 m, for whoever asks about a single point: ground
  // that was worked for an hour has hundreds of strokes and a dozen in one place.
  const s=e.r+HALO,lo=Math.floor((strokeLow(e)-HALO)/bandHeight),hi=Math.floor((strokeHigh(e)+HALO)/bandHeight)
  for(let i=Math.floor((e.x-s)/2);i<=Math.floor((e.x+s)/2);i++)for(let j=Math.floor((e.z-s)/2);j<=Math.floor((e.z+s)/2);j++){
   const key=i+j*131072,list=local.get(key)
   if(list)list.push(e);else local.set(key,[e])
   for(let b=lo;b<=hi;b++){
    const id=layer(key,b),slice=bands.get(id)
    if(slice)slice.push(e);else bands.set(id,[e])
   }
  }
  if(strokeLow(e)<=0&&strokeHigh(e)>=0)flooded.clear()
  version++
 }
 function replay(edits){
  // A new column can contain an older stroke crossing the boundary.
  // Restore save order, including the original water connection numbers.
  local.clear();bands.clear();map.clear();flooded.clear()
  version++
  edits.forEach(apply)
 }
 history.forEach(apply)
 // Boolean operations on vertical rock intervals keep exact floor and
 // ceiling heights even when several independent tunnels cross one column.
 function floor(x,y,z){
  const below=Number.isFinite(y)&&hollow(x,y,z)
  if(below)return below.lo
  const base=chart.height(x,z)
  const edits=local.get(patch(x,z))
  if(!edits)return base
  let runs=[[-Infinity,base]]
  for(const e of edits){
   const d=e.r*e.r-(x-e.x)**2-(z-e.z)**2
   if(d<=0||e.box&&Math.max(Math.abs(x-e.x),Math.abs(z-e.z))>=e.box)continue
   const len=Math.sqrt(d)
   let lo=e.y-len,hi=e.y+len
   if(e.hi!==undefined){lo=bottomAt(e,x,z);hi=e.hi}
   else if(Number.isFinite(e.level)){
    if(e.fill)hi=Math.min(hi,e.level)
    else lo=Math.max(lo,e.level)
    if(lo>=hi)continue
   }
   const next=[]
   if(e.fill){
    for(const v of runs){
     if(v[1]<lo||v[0]>hi)next.push(v)
     else{lo=Math.min(lo,v[0]);hi=Math.max(hi,v[1])}
    }
    next.push([lo,hi])
   }else for(const v of runs){
    if(v[1]<=lo||v[0]>=hi)next.push(v)
    else{
     if(v[0]<lo)next.push([v[0],lo])
     if(v[1]>hi)next.push([hi,v[1]])
    }
   }
   runs=next
  }
  let top=-Infinity,bottom=Infinity
  for(const v of runs){
   if(v[1]<=y+.53)top=Math.max(top,v[1])
   bottom=Math.min(bottom,v[1])
  }
  return top===-Infinity?bottom:top
 }
 function density(x,y,z,base=chart.height(x,z)){
  let phi=Math.max(y-base,air(x,y,z))
  const edits=bands.get(layer(patch(x,z),Math.floor(y/bandHeight)))
  if(edits)for(const e of edits){
   let d=e.hi===undefined?e.r-Math.sqrt((x-e.x)**2+(y-e.y)**2+(z-e.z)**2):Math.min(e.box?e.box-Math.max(Math.abs(x-e.x),Math.abs(z-e.z)):e.r-Math.hypot(x-e.x,z-e.z),y-bottomAt(e,x,z),e.hi-y)
   if(d< -HALO)continue
   if(e.hi===undefined&&Number.isFinite(e.level))d=Math.min(d,(y-e.level)*(e.fill?-1:1))
   phi=e.fill?Math.min(phi,-d):Math.max(phi,d)
  }
  return phi
 }
 const solid=(x,y,z)=>density(x,y,z)<=0
 function ray(o,v,max){
  const length=Math.hypot(v.x,v.y,v.z)
  if(!length)return null
  const at=d=>({x:o.x+d*v.x/length,y:o.y+d*v.y/length,z:o.z+d*v.z/length})
  const hit=d=>{const a=at(d);return solid(a.x,a.y,a.z)}
  let end=0
  while(end<max&&!hit(end))end+=.097
  if(end>max||!hit(end))return null
  let start=Math.max(0,end-.097)
  for(let i=0;i<10;i++){
   const mid=(start+end)*.5
   if(hit(mid))end=mid
   else start=mid
  }
  return at(end)
 }
 // A depression only becomes a canal when a chain of open cells at
 // lake level actually breaks through to a wet part of the survey.
 // Store results by component. Dams invalidate connectivity, including
 // on the far side of the cut, without scanning the rest of the lake.
 const cell=(i,j)=>i+524288*j
 function water(x,z){
  if(!editsAt(map,x,z))return chart.water(x,z)
  if(solid(x,0,z))return false
  if(chart.water(x,z))return true
  const i=Math.floor(x*3),j=Math.floor(z*3),origin=cell(i,j)
  if(flooded.has(origin))return flooded.get(origin)
  const queue=[i,j],open=[],seen=new Set([origin])
  let wet=false
  for(let a=0;a<queue.length;a+=2){
   const u=queue[a],v=queue[a+1],key=cell(u,v)
   if(flooded.has(key)){
    if(flooded.get(key)){wet=true;break}
    continue
   }
   const px=(u+.5)/3,pz=(v+.5)/3
   if(solid(px,0,pz))continue
   open.push(key)
   if(chart.water(px,pz)){wet=true;break}
   // Outside edited cells only the original water can feed a channel.
   if(!editsAt(map,px,pz))continue
   for(const [du,dv] of neighbours){
    const id=cell(u+du,v+dv)
    if(!seen.has(id)){seen.add(id);queue.push(u+du,v+dv)}
   }
  }
  for(const id of open)flooded.set(id,wet)
  return wet
 }
 return {...chart,camps:camps.concat(coves),source:chart,cutId:e=>numbers.get(e),apply,replay,density,solid,floor,height:(x,z)=>floor(x,Infinity,z),water,ray,map,get version(){return version}}
}
// An open shaft still puts its climber out of reach of the surface.
export const inDig=(chart,q,depth=1)=>!!(q&&!q.cave&&chart?.map?.has(square(q.x,q.z))&&q.y+depth<chart.source.height(q.x,q.z))
export const belowRock=(chart,q)=>inDig(chart,q,1.9)&&q.y+1.9<chart.height(q.x,q.z)
export function townAt(chart,x,z){
 const port=chart.nearest(x,z)
 const radius=port.kind==='capital'?470:235
 return Math.hypot(port.landX-x,port.landZ-z)<radius?district(chart.source||chart,port):null
}
// The preview and the builder check the same footprint, including the builder.
export function placementError(w,chart,b,q,players,id,below){
 const error=outpostError(w,chart,b)
 if(error)return error
 if(inside(b,q,.4))return 'Take a step back'
 for(const p of players)if(p.id!==id&&p.travel&&(!below||Math.abs(p.travel.y-q.y)<2.6)&&inside(b,p.travel,.4))return 'Somebody is standing there'
 return ''
}
export function outpostError(w,chart,b){
 if(!Object.hasOwn(plans,b.kind))return 'Select a plan'
 if(!Number.isFinite(b.x+b.z)||Math.abs(b.x)>49500||Math.abs(b.z)>21500)return 'Beyond the chart'
 // A miner can light a gallery or rest on a bench without founding
 // a settlement. The same reserve and ownership rules still apply.
 const fitting=Number.isFinite(b.mine)&&fittings.includes(b.kind)
 const held=fitting&&!reserveAt(b.x,b.z)?'':holdError(w,chart,b)
 if(held)return held
 const [sx,sz]=size(b)
 if(isPen(b)&&chart.country)for(let i=-6;i<=6;i+=2)for(let j=-6;j<=6;j+=2)
  if(chart.country.still(b.x+i,b.z+j)!==null||chart.height(b.x+i,b.z+j)<.2)return 'The whole pen needs dry ground.'
 if(siteCleared(b.x,b.z,3)||siteAt(b.x,b.z)&&b.kind!=='deck'&&siteCleared(b.x,b.z,9))return 'This ground is spoken for'
 const farm=(chart.source||chart).country?homeNear(chart.source||chart,b.x,b.z):null
 if(farm&&(distance(b,farm)<48||farm.pens.some(o=>distance(o,b)<11+Math.hypot(sx,sz)/2)))return 'Somebody farms here. Ask them for the next lot.'
 const town=townAt(chart,b.x,b.z)
 if(town){
  for(let x=-sx/2;x<=sx/2;x++)for(let z=-sz/2;z<=sz/2;z++){
   if(town.reserved(b.x+x,b.z+z))return 'Town commons'
  }
 }
 if(b.flaw)return b.flaw
 if(hung(b)){
  if(b.kind!=='torch')return 'Select a plan'
  const pool=Number.isFinite(b.mine)&&poolAt(chart,w.mine,b.x,b.hook,b.z)
  if(pool&&pool.level>b.hook)return 'Pump out the water first'
  if(w.builds.some(q=>q.kind==='torch'&&distance(q,b)<.5&&Math.abs(q.y-b.hook)<1))return 'There is a torch here already'
  return wallError(chart,w.builds,b)
 }
 if(b.trestle&&!supportsStilts(b.kind))return 'Select a smaller plan'
 const site=footing(b,chart,plans[b.kind])
 if(site.error)return site.error
 if(site.cut&&bigCutBank(b.x,b.z,Math.hypot(sx,sz)/2+2))return cutWarning
 // The cut keeps to the plan, so nothing next door loses its footing. Only a room
 // right underneath another building, or under the lake bed, needs its roof.
 if(site.cut&&site.head){
  const roof=site.y+site.head+.3
  for(const q of w.builds)if(q.y>site.y+.5&&q.y<roof+.7&&q.id!==b.on){const [u,v]=size(q);if(Math.abs(q.x-b.x)<(sx+u)/2&&Math.abs(q.z-b.z)<(sz+v)/2)return 'Too close under the '+plans[q.kind].name.toLowerCase()}
  const bed=(chart.source||chart).height(b.x,b.z)
  if(bed<0&&roof>bed-1)return 'The lake is right above. Dig lower first.'
 }
 if(isPier(b.kind)){
  const o=jettyBox({...b,jetty:site.jetty});if(w.builds.some(q=>q.x+size(q)[0]/2>o.x0&&q.x-size(q)[0]/2<o.x1&&q.z+size(q)[1]/2>o.z0&&q.z-size(q)[1]/2<o.z1))return 'Something of yours is in the way of the '+(b.kind==='wharf'?'jetty':'pier')
  if(w.builds.some(q=>{if(!q.jetty)return false;const e=jettyBox(q);return e.x0-6<o.x1&&e.x1+6>o.x0&&e.z0-6<o.z1&&e.z1+6>o.z0}))return 'Two landings side by side would be in each other’s way'
 }
 for(const q of w.builds)if(q.jetty){const o=jettyBox(q);if(b.x+sx/2>o.x0&&b.x-sx/2<o.x1&&b.z+sz/2>o.z0&&b.z-sz/2<o.z1)return q.kind==='wharf'?'The barge needs that water':'The ship needs that water'}
 const mine=Number.isFinite(b.mine)
 if(mine){
  if(isPier(b.kind)||b.kind==='camp'||b.kind==='slipway')return 'Choose a site on the surface'
  const span=Math.hypot(sx,sz)/2
  if(w.mineRails?.some(t=>trackDistance(t,b.x,b.z,site.y)<span+.65)
   ||w.mineProps?.some(t=>Math.abs(t.y-site.y)<2&&distance(t,b)<span+.2)
   ||w.shafts?.some(t=>t.y0<site.y+2&&t.y1>site.y-.4&&distance(t,b)<span+.35))return 'Leave the passage clear'
  const pool=poolAt(chart,w.mine,b.x,site.y+.15,b.z)
  if(pool&&pool.level>site.y+.05)return 'Pump out the water first'
 }
 if(!mine&&!b.trestle&&!b.on&&!plans[b.kind].span){
  if(pieces[b.kind]&&!site.cut){
   const reason=pieceError(chart,b)
   if(reason)return reason+' · Press T for trestles'
  }
  const y=chart.height(b.x,b.z)
  if(y<.15&&b.kind!=='deck'&&!isPier(b.kind))return supportsStilts(b.kind)?'Choose dry ground or press T for trestles':'Too wet here  ·  Choose higher ground'
  if(b.kind!=='deck'&&!isPier(b.kind)&&site.y-y>3.2)return 'Too steep. Try trestles.'
 }
 if(chart.camps?.some(c=>inside(b,c,c.radius||3.7)&&!w.encounters?.[c.id]?.looted))return 'Clear the bandit camp and recover its chest first'
 for(const q of w.builds){
  if(hung(q)||(mine||Number.isFinite(q.mine))&&Math.abs(q.y-site.y)>3.2)continue
  const [u,v]=size(q),dx=Math.abs(q.x-b.x)-(sx+u)/2,dz=Math.abs(q.z-b.z)-(sz+v)/2,gap=gapOf(b,q)
  if(b.on&&q.kind==='deck'||q.on&&b.kind==='deck')continue
  if(dx<-.01&&dz<-.01)return q.kind==='deck'&&b.kind==='deck'?'There is a floor here already':q.kind==='deck'&&!mayStand(b.kind)?'The '+plans[b.kind].name.toLowerCase()+' needs open ground':'Site occupied'
  if(gap&&dx<gap-.01&&dz<gap-.01)return 'Too close to the '+plans[q.kind].name.toLowerCase()+'  ·  Leave room to walk between them'
  if(airOf(q.kind)||['lamp','wall'].includes(q.kind)){if(hasDoor(b.kind)&&inside(q,doorway(b,1.15),.2))return 'The '+plans[q.kind].name.toLowerCase()+' would block its door  ·  R turns it'}
  if(airOf(b.kind)||['lamp','wall'].includes(b.kind)){if(hasDoor(q.kind)&&inside(b,doorway(q,1.15),.2))return 'That would block the door of the '+plans[q.kind].name.toLowerCase()}
 }
 if(w.builds.length>=room)return 'The lake has '+room.toLocaleString('en')+' buildings, and that is the most it can hold'
 return ''
}
// How many buildings there can be on the whole lake, whoever put them there.
export const room=5000
const sluice=camps.find(c=>c.kind==='mouth')
const ridge=camps.find(c=>c.kind==='crag')
export function ropeWalk(chart,w,x,z,y){
 return ridge&&!w?.encounters?.[ridge.id]?.retired?bridgeFloor(chart,ridge,x,z,y):-Infinity
}
export function nearbyGround(chart,p,x,z,w){
 const s=hollow(x,p.y,z,p.swim?1.24:.65)
 if(s){const l=caveLiftAt(s.c,x,p.y,z,w);return l!==null?Math.max(s.lo,l):s.lo}
 const town=townAt(chart,x,z)
 let y=town?.reserved(x,z)?town.ground(x,z):chart.floor(x,p.y,z)
 const shell=w?.tracks?.[carryId]
 if(shell&&Math.abs(x-shell.x)<6&&Math.abs(z-shell.z)<6)y=Math.max(y,shellTop(shell,x,z))
 if(w?.encounters?.rafts&&p.y>-.78)y=Math.max(y,raftFloor(w.encounters.rafts,x,z))
 y=Math.max(y,houseGround(x,z,p.y),ringFloor(x,z,w),ropeWalk(chart,w,x,z,p.y))
 // The jetty at Red Sluice is low enough for a swimmer to climb out.
 if(Math.abs(x-sluice.x)<38&&Math.abs(z-sluice.z)<38&&p.y>=-.69&&!w?.encounters?.[sluice.id]?.retired){
  const dx=x-sluice.x,dz=z-sluice.z,a=Math.cos(sluice.facing),b=Math.sin(sluice.facing),u=a*dx-b*dz
  if(u>=16.2&&u<=36.3&&Math.abs(b*dx+a*dz)<1.65)y=Math.max(y,.44)
 }
 if(inReach(x,z))y=Math.max(y,shelfHeight(x,z))
 if(y<iceHeight&&p.y>=-.7&&bearingIce(chart,x,z))y=iceHeight
 if(w?.icebound&&!p.ride&&!previewing(chart)){
  const surface=underfoot(w,x,z)
  if(surface)y=Math.max(y,surface.y)
 }
 y=Math.max(y,siteFloor(x,z,p.y,p.y<0?1.1:.62,w?.time??bridgeTime(w)?.time,w?.province?.sites?.state??w?.sites?.state),farmFloor(chart.source||chart,x,z,p.y),roadFloor(x,z,p.y,p.y<0?1.1:.62,bridgeTime(w)))
 if(w&&!p.ride)y=Math.max(y,bodyFloor(w,x,z,p.y))
 if(w)for(const b of w.builds){const span=13+(b.jetty||(b.stage?30:0));if(!b.done||Math.abs(b.x-x)>span||Math.abs(b.z-z)>span)continue
  const deck=Math.max(floorAt(b,x,z,p.y),approachFloor(b,x,z))
  if(deck<=p.y+(p.y<0?1.1:.6))y=Math.max(y,deck)
 }
 if(climbs(p))y=Math.max(y,topsAt(chart,w,x,z,p.y+.6))
 return y
}
// The ground outside a bay, or whatever floor lies on it, for steps down from it.
// A stair goes no further into the lake than one can stand.
export const groundUnder=(chart,land,b)=>(x,z)=>Math.max(-.6,nearbyGround(chart,{x,z,y:b.y-.3},x,z,{...land,builds:land.builds.filter(o=>o!==b&&Math.abs(o.x-x)<14&&Math.abs(o.z-z)<14)}))
// Feet keep to the bottom until the water is at the chest. Whoever is afloat
// already stands up a little sooner than they had to start swimming.
const afloatAt=1.2
export const standAt=1
// Whoever is up to the waist or deeper, on their feet or off them.
export const soaked=q=>!!q&&(q.swim||(q.wade||0)>.45)
// Whoever walks along the edge of a quay is kept on it. Whoever walks at the
// edge goes over it, into the water or down the bank: it is their walk.
// strict: stepping round a post, which is no reason to be put in the lake.
function dryshod(chart,q,dx,dz,dt,w,strict){
 const speed=Math.hypot(dx,dz);if(speed<1e-6)return [0,0]
 // Whoever is wading has wet feet as it is.
 if(q.wade>.2)return [dx,dz]
 const over=(a,b,t)=>{const x=q.x+a*t,z=q.z+b*t,y=nearbyGround(chart,q,x,z,w),fall=q.y-y;return fall>2.7||fall>.6&&y<-.3&&chart.water(x,z)}
 // Where the foot goes, and where the next one would.
 const sheer=(a,b)=>over(a,b,dt)||over(a,b,Math.max(dt,.3/speed))
 if(!sheer(dx,dz))return [dx,dz]
 // Cutting a corner, with the quay again a stride further on, is not leaving it.
 if(!strict)strict=[.8,1.2,1.6].some(m=>!over(dx,dz,m/speed))
 const first=q.lean||1
 for(const t of strict?[.3,.6,.9,1.2,1.45]:[.13,.26,.39])for(const f of [first,-first]){
  const c=Math.cos(t),s=f*Math.sin(t),a=(dx*c-dz*s)*c,b=(dx*s+dz*c)*c
  if(!sheer(a,b)){q.lean=f;return [a,b]}
 }
 return strict?[0,0]:[dx,dz]
}
// One step of a walker: dry feet, then each axis by itself so that walls are
// slid along, then round anything narrow enough to step round, such as a post.
const rides=new WeakMap()
export function stride(chart,q,dx,dz,dt,w,{leap=false,settle=false}={}){
 const clock=bridgeTime(w)
 if(rideBridge(q,clock))return
 const _sTime=w?.time??clock?.time,_sState=w?.province?.sites?.state??w?.sites?.state
 rideFloatingSite(q,_sTime,_sState)
 const shell=w?.tracks?.[carryId]
 if(shell?.hp&&Math.abs(q.x-shell.x)<7&&Math.abs(q.z-shell.z)<7){
  const last=rides.get(q)
  if(last&&Math.hypot(shell.x-last.x,shell.z-last.z)<1.3&&Math.abs(q.y-shellTop(last,q.x,q.z))<.43&&q.y>last.y+.65&&!q.airTime){
   const c=Math.cos(shell.yaw-last.yaw),s=Math.sin(shell.yaw-last.yaw),x=q.x-last.x,z=q.z-last.z
   walkable(chart,q,shell.x+c*x-s*z,shell.z+c*z+s*x,w)
  }
  rides.set(q,{x:shell.x,y:shell.y,z:shell.z,yaw:shell.yaw,hp:1,slope:shell.slope})
  settle=true
 }else if(rides.delete(q))settle=true
 const x=q.x,z=q.z
 // A moving waterline also changes the footing of somebody standing still.
 if(q.tide||w?.tracks?.['den:drowned/0']?.tide&&ringLevel(x,z,1))settle=true
 // Pushing through leaves is slower going.
 if(!q.swim&&!q.ride&&(dx||dz)&&siteDrawn(q.x,q.y,q.z,undefined,undefined,_sState,_sTime)===2){dx*=.62;dz*=.62}
 // Filter buildings once per step so dryshod and wall-slide probes don't rescan whole towns.
 if(w?.builds?.length>24){
  const reach=Math.max(2,Math.hypot(dx,dz)*dt+2),near=[]
  for(const b of w.builds){
   const span=14+reach+(b.jetty||(b.stage?30:0))
   if(Math.abs(b.x-x)<=span&&Math.abs(b.z-z)<=span)near.push(b)
  }
  w={...w,builds:near}
  bridgeClock(clock,w)
 }
 if(!q.swim&&!leap)[dx,dz]=dryshod(chart,q,dx,dz,dt,w)
 // The whole step if it is free. Else what is left of it on either axis, with
 // the same care for the edge.
 const some=Math.abs(dx)+Math.abs(dz)>.01
 if(some&&!walkable(chart,q,x+dx*dt,z+dz*dt,w)||!some&&settle){
  const step=(a,b)=>{if(!q.swim&&!leap&&some&&a+b){[a,b]=dryshod(chart,q,a,b,dt,w,true)}return walkable(chart,q,q.x+a*dt,q.z+b*dt,w)}
  // A wall runs whichever way it was built: turn along it, and lose what was pressed into it.
  let slid=false
  if(some)for(const t of [.12,.26,.42,.62,.85,1.08,1.28]){
   for(const f of [q.lean||1,-(q.lean||1)]){const c=Math.cos(t),s=f*Math.sin(t);if(step((dx*c-dz*s)*c,(dx*s+dz*c)*c)){slid=true;q.lean=f;break}}
   if(slid)break
  }
  if(!slid){
   if(Math.abs(dx)>.01)step(dx,0)
   if(Math.abs(dz)>.01||settle)step(0,dz)
  }
 }
 syncMovingSiteRide(q,_sTime,_sState)
 const speed=Math.hypot(dx,dz)
 if(q.swim||leap||speed<1.5||Math.hypot(q.x-x,q.z-z)>speed*dt*.25)return
 const a=dx/speed,b=dz/speed,first=q.lean||1
 for(const f of [first,-first]){
  const px=-b*f,pz=a*f,probe={...q}
  if(!walkable(chart,probe,q.x+px*.62+a*.55,q.z+pz*.62+b*.55,w)||probe.swim)continue
  for(const k of [.3,0]){
   const [ex,ez]=dryshod(chart,q,(px*.9+a*k)*speed*.8,(pz*.9+b*k)*speed*.8,dt,w,true)
   if(ex*px+ez*pz>.5&&walkable(chart,q,q.x+ex*dt,q.z+ez*dt,w)){q.lean=f;syncMovingSiteRide(q,_sTime,_sState);return}
  }
 }
}
const round=[0,1,2,3,4,5,6,7].map(i=>[.42*Math.sin(i*Math.PI/4),.42*Math.cos(i*Math.PI/4)])
const shy=(town,x,z,y)=>{for(const [a,b] of round)if(town.reserved(x+a,z+b)&&town.ground(x+a,z+b)>y)return true;return false}
// How far up somebody in the air can go before their head is in rock or in the
// ceiling of whatever they are standing in.
export function airRoom(chart,p,w,want=p.lift||0){
 if(!(want>0)||p.swim)return want
 const {x,y,z}=p,head=stature(p)-.08,builds=(w?.builds||[]).filter(b=>b.done&&Math.abs(x-b.x)<12&&Math.abs(z-b.z)<12&&!structureCollision(b,p,.19))
 const q={x,y,z,posture:posture(p)}
 for(let up=.12;;up+=.12){
  const h=Math.min(want,up);q.y=y+h
  if(chart.solid(x,y+head+h,z)||builds.some(b=>structureCollision(b,q,.19)))return Math.max(0,h-.12)
  if(h===want)return want
 }
}
// A roof stops the jump, not the runner. Where there is no room for the whole
// of the leap there may be room for less of it.
export function walkable(chart,p,x,z,w,checkGrove=true){
 if(tread(chart,p,x,z,w,checkGrove))return true
 const full=p.swim?0:p.lift||0
 if(!(full>.02))return false
 for(const share of [.72,.46,.22,0]){
  p.lift=full*share
  const ok=tread(chart,p,x,z,w,checkGrove)
  p.lift=full
  if(ok)return true
 }
 return false
}
function tread(chart,p,x,z,w,checkGrove){
 if(caveNear(x,z)){
  const s=hollow(x,p.y,z,p.swim?1.24:.65)
  if(s)return caveStep(p,x,z,s,w)
  if(caveCutAt(x,z)||p.cave&&p.y<chart.height(x,z)-.65)return false
 }
 if(x< -50000||x>50000&&x>easternLimit(z,50000)||Math.abs(z)>22000)return false
 const town=townAt(chart,x,z)
 if(town?.blocked(x,z)||locked(town,p,x,z,w))return false
 if(town&&p.swim){
  // Hold a swimmer's shoulders off the timber. When leaving the pier
  // allow travel out through the same margin without pressing into it.
  const at=town.local(x,z)
  for(const span of town.piers){
   if(at.z<span.back||at.z>span.front)continue
   const gap=Math.abs(at.x-span.x)-span.w/2
   if(gap>=.53||gap<0)continue
   if(Math.abs(town.local(p.x,p.z).x-span.x)>gap+span.w/2+.0001)return false
  }
 }
 const lift=p.swim?0:p.lift||0
 const y=nearbyGround(chart,lift?{...p,y:p.y+lift}:p,x,z,w)
 // In the air the knees are drawn up: over what they clear, and onto what they reach.
 const over=lift?lift+tuck:0
 const step=p.swim&&!(p.depth>.08)?1.14:Math.max(.64,over+.04)
 // Whoever is somehow underneath a floor already is let up through it.
 if(y>p.y+step&&!(y<=nearbyGround(chart,p,p.x,p.z,w)+.05)||chart.solid(x,p.y+(p.swim?1:stature(p)-.16),z)||chart.solid(x,p.y+Math.min(.71,stature(p)*.57),z))return false
 // Room for a pair of shoulders beside a quay, or the eye goes into the stone.
 if(town&&shy(town,x,z,p.y+step)&&!shy(town,p.x,p.z,p.y+step))return false
 const head=p.swim?.95:stature(p),under=Math.max(y,p.swim?(p.pool||0)-.59:y)
 const _ot=w?.time??bridgeTime(w)?.time,_os=w?.province?.sites?.state??w?.sites?.state
 if(siteOver(x,z,under+Math.min(.62,head*.5),under+head,_ot,_os)&&!siteOver(p.x,p.z,p.y+Math.min(.62,head*.5),p.y+head,_ot,_os))return false
 // A pond, or a river above the lake, has a level of its own.
 // A gallery beneath an intact lake bed has a floor of its own.
 const covered=chart.map.size&&editsAt(chart.map,x,z)&&chart.height(x,z)>y+.62
 const sump=w?.mine&&poolAt(chart,w.mine,x,y+.25,z)
 // A roof above zero still leaves a flooded passage. Only a solid
 // layer between the floor and the waterline keeps the lower cut dry.
 const tide=ringLevel(x,z,w?.tracks?.['den:drowned/0']?.tide??w?.tide)
 const lake=!sump&&y<tide-.01&&chart.water(x,z)&&(!covered||chart.floor(x,0,z)<=y+.01)
 const pool=sump?sump.level:lake||covered?null:chart.still?.(x,z)??null
 // Never put a swimmer on the far side of the roof of a drowned gallery.
 if(sump&&pool>y+1&&chart.ray({x,y:y+.35,z},{x:0,y:1,z:0},Math.min(3,pool-y+.15)))return false
 const level=pool??tide,wet=lake||pool!==null&&y<pool-.01,low=(h,top)=>chart.map.size&&(chart.solid(x,h+top,z)||chart.solid(x,h+Math.min(.77,top*.8),z))
 // Where the roof is too low to stand up under, one goes on swimming.
 const swims=wet&&(y<level-(p.swim?p.depth>.08?.75:standAt:afloatAt)||y<level-.59&&low(y,1.64))
 // When leaving water, check the height we will have on the next step.
 // A swimmer who can fit beneath a lip may not be able to stand there.
 if(swims?low(Math.max(level-.59-(p.depth||0),y),1):low(y,stature(p)-.08))return false
 // A swimmer can be several metres above the sounding. Test the part
 // of the wall level with the body, and allow an old save to back out.
 const feet=swims?Math.max(y,level-.59-(p.depth||0)):lift?Math.max(y,p.y+over):y
 const gap=cliffGap(chart.source,x,feet,z,head)
 if(gap<.19&&gap<cliffGap(chart.source,p.x,feet,p.z,head))return false
 if(w){
  if(swims&&w.skiffs&&swimsIntoSkiff(w,p,x,z,feet+.95))return false
  const q={x,y:lift?Math.max(y,p.y+over):y,z,posture:posture(p)}
  if(lift&&chart.solid(x,Math.max(y,p.y+lift)+head-.08,z))return false
  if(w.mineProps?.some(t=>Math.abs(y-t.y)<1.7&&distance(q,t)<.37&&distance(p,t)>distance(q,t)))return false
  if(ringPost(x,z)&&!ringPost(p.x,p.z)&&ringClear(w))return false
  if(millBlocked(w,p,q))return false
  if(granite(w,x,z,.28,y)&&!granite(w,p.x,p.z,.28,p.y))return false
  if(timber(w,x,z,.28)&&!timber(w,p.x,p.z,.28))return false
  if(campObstacle(w,q,chart)&&!campObstacle(w,p,chart))return false
  // Keep the camera out of a bear's head without trapping somebody
  // already inside its reach. A dodge across its path stays free.
  for(const id in w.tracks){
   const e=w.tracks[id]
   if(e.kind==='sedgemaw'&&e.hp&&distance(q,e)<7&&mawGap(e,q)<1.94&&mawGap(e,q)<mawGap(e,p))return false
   if(!e.target||!e.hp||Math.abs(x-e.x)>2||Math.abs(z-e.z)>2||Math.abs(y-e.y)>1.6)continue
   const gap=e.kind==='quarrywarden'?1.85:e.kind==='irontusk'?1.95:e.kind==='redthroat'?1.38:e.kind==='moose'?1.58:e.kind==='bear'?1.29:.91
   if(distance(q,e)<gap&&distance(q,e)<distance(p,e))return false
  }
  for(const b of w.builds)if(b.done&&Math.abs(q.x-b.x)<12&&Math.abs(q.z-b.z)<12&&distance(q,b)<12&&structureCollision(b,q,.19)&&!structureCollision(b,p,.19))return false
  if(checkGrove)for(const o of nearbyGrove(chart.source,x,z,3)){
   if(w.felled[o.id]||Math.abs(o.y-y)>1.3||o.type==='rock'&&(q.y>o.y+o.height||climbs(p)&&q.y>=rockTop(o,x,z)-.03))continue
   if(distance(q,o)<bulk(o)&&distance(q,o)<distance(p,o))return false
  }
  if(checkGrove&&chart.source?.country)for(const o of bushNear(chart,x,z,1,w.builds)){
   if(Math.abs(o.y-y)>1.6||q.y>o.y+o.height-.1)continue
   if(distance(q,o)<bulk(o)&&distance(q,o)<distance(p,o))return false
  }
 }
 if(archWall(x,z,y)&&!archWall(p.x,p.z,p.y))return false
 if(houseWall(x,z,y)&&!houseWall(p.x,p.z,p.y))return false
 if(siteBlocked(x,lift?Math.max(y,p.y+over):y,z,w?.sites)&&!siteBlocked(p.x,p.y,p.z,w?.sites))return false
 if(siteDrawn(x,lift?Math.max(y,p.y+over):y,z,p.x,p.z,w?.sites,_ot)===1)return false
 if(vergeBlocked(chart,x,z,y)&&!vergeBlocked(chart,p.x,p.z,p.y))return false
 if(roadBlocked(x,z,lift?Math.max(y,p.y+over):y,.12,bridgeTime(w),p)&&!roadBlocked(p.x,p.z,p.y,.12,bridgeTime(w),p))return false
 if(w&&bodyBlocked(w,x,z,lift?Math.max(y,p.y+over):y,p,p.ride?{ride:p.ride,over:true,pad:.12}:undefined))return false
 if(farmBlocked(chart.source||chart,x,z,lift?Math.max(y,p.y+over):y,w)&&!farmBlocked(chart.source||chart,p.x,p.z,p.y,w))return false
 if(p.cave)p.cave=''
 p.swim=swims
 if(tide)p.tide=tide;else if(p.tide)delete p.tide
 p.pool=p.swim&&pool!==null?pool:0
 p.depth=p.swim&&!p.pool?Math.max(0,Math.min(10,p.depth||0,level-.59-y)):0
 if(climbs(p)&&!swims&&topsAt(chart,w,x,z,y+.01)>=y-.01)p.perch=true;else delete p.perch
 p.x=x;p.z=z;p.y=p.swim?Math.max(level-.59-p.depth,y):y
 if(wet&&!p.swim)p.wade=Math.round((level-y)*100)/100;else delete p.wade
 return true
}

const low=(q,town)=>q.swim?!(q.depth>.08)&&q.y>=-.69:q.wade>0||!!(town&&q.y<.55&&town.level(town.local(q.x,q.z).x,town.local(q.x,q.z).z)<.55)
// A swimmer or wader can pull up on any open side of a reachable pier. Test the
// same landing on both peers. Cargo, posts and rails require a clear approach.
export function pierLanding(town,q,w,chart){
 if(!low(q,town))return null
 if(!town){
  if(!w)return null
  for(const b of w.builds)if(b.jetty&&Math.abs(b.x-q.x)<16+b.jetty&&Math.abs(b.z-q.z)<16+b.jetty){const to=climb(b,q);if(to)return to}
  return q.swim||q.wade>.25?ledgeUp(chart,q,w):null
 }
 // A post or a crate in the way is no reason to drown: along the edge there is
 // room for two hands within an arm's reach or two.
 const at=town.local(q.x,q.z),ceil=Math.max(-.4,town.level(at.x,at.z)+.4)
 for(const d of along)for(const [u,v,only] of d?[[0,d,'side'],[d,0,'head']]:[[0,0]]){
  const e=town.world(at.x+u,at.z+v);if(d&&(town.blocked(e.x,e.z)||town.level(at.x+u,at.z+v)>ceil))continue
  const to=edgeUp(town,{...q,x:e.x,z:e.z},only);if(to)return to
 }
 return q.swim||q.wade>.25?ledgeUp(chart,q,w):null
}
// Anything else that somebody has built out over the water: a deck, a floor, a
// walkway. What two arms can manage is a good deal when one is cold.
const reaches=[[.62,0],[.95,0],[.8,.55],[.8,-.55],[1.3,0],[1.2,.45],[1.2,-.45],[1.7,0]],arms=1.95
function ledgeUp(chart,q,w){
 if(!chart||!w)return null
 const floor=(x,z)=>{const y=nearbyGround(chart,{...q,y:arms-.6,swim:false,lift:0},x,z,w);return y>.08&&y<=arms&&y>chart.height(x,z)+.3?y:null}
 // From right underneath there is no way up through the planks.
 if(floor(q.x,q.z)!==null)return null
 const clear=(x,z,y)=>!w.builds.some(b=>b.done&&Math.abs(b.x-x)<9&&Math.abs(b.z-z)<9&&structureCollision(b,{x,z,y,posture:0},.2))
 const stand=(d,a)=>{
  const x=q.x+d*Math.sin(a),z=q.z-d*Math.cos(a),y=floor(x,z);if(y===null)return null
  const at={x,z,y,yaw:q.yaw,swim:false,depth:0,posture:0}
  if(!walkable(chart,at,x,z,w)||at.swim||Math.abs(at.y-y)>.04)return null
  // A rail or a wall along the edge has to be gone round.
  for(let i=1;i<=4;i++)if(!clear(q.x+(x-q.x)*i/4,q.z+(z-q.z)*i/4,y))return null
  return {x,z,y}
 }
 for(const [d,t] of reaches){const to=stand(d,q.yaw+t);if(to){const on=stand(d+.4,q.yaw+t);return on&&Math.abs(on.y-to.y)<.04?on:to}}
 return null
}
const along=[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3,-3]
function edgeUp(town,q,only){
 const {x,z}=town.local(q.x,q.z),top=q.swim?2.15:Math.max(2.15,q.y+2.25)
 const decks=town.decks?town.piers.concat(town.decks.filter(d=>d.type==='knee')):town.piers
 for(const p of decks){
  const hw=p.w/2,cx=Math.max(p.x-hw,Math.min(p.x+hw,x)),cz=Math.max(p.back,Math.min(p.front,z))
  const gap=Math.hypot(x-cx,z-cz),head=z>=p.front-.002&&Math.abs(x-p.x)<=hw+.5
  if(only&&only!==(head?'head':'side'))continue
  if(gap>1.12)continue
  if(gap<.002){
   if(q.swim)continue
   if(Math.min(hw-Math.abs(x-p.x),p.front-z)>.35)continue
  }
  const mx=Math.min(1.25,hw-.35)
  const tx=head?Math.max(p.x-hw+.6,Math.min(p.x+hw-.6,cx)):p.x+(x<p.x?-1:1)*(hw-mx)
  const tz=head?Math.max(p.back+.6,p.front-1.2):Math.max(p.back+.6,Math.min(p.front-.6,cz))
  const py=p.y+(p.end-p.y)*Math.min(1,Math.max(0,(p.front-tz)/p.d))
  if(py>top||py<=q.y+.55)continue
  const to=town.world(tx,tz),dx=to.x-q.x,dz=to.z-q.z
  if(dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw)<.25*Math.hypot(dx,dz))continue
  if(town.blocked(to.x,to.z)||Math.abs(town.ground(to.x,to.z)-py)>.08)continue
  let clear=true;for(let i=1;i<=7;i++)if(town.blocked(q.x+dx*i/8,q.z+dz*i/8))clear=false
  if(clear)return {...to,y:py}
 }
 if(only)return null
 // Boardwalks and rafts have four sides, and may lie at any angle, or be round.
 for(const p of town.walks||[]){
  if(Math.min(p.y,p.end)>top)continue
  const a=p.a||0,c=Math.cos(a),s=Math.sin(a),dx=x-p.x,dz=z-p.z,u=c*dx-s*dz,v=s*dx+c*dz,X=p.w/2,Z=p.d/2;let U=u,V=v
  if(p.round){const l=Math.hypot(u,v);if(l<X-.002||l>X+1.12)continue;U=u/l*(X-Math.min(1.1,X-.3));V=v/l*(X-Math.min(1.1,X-.3))}
  else{
   const gu=Math.abs(u)-X,gv=Math.abs(v)-Z,gap=Math.hypot(Math.max(0,gu),Math.max(0,gv))
   if(Math.max(gu,gv)<-.002||gap>1.12)continue
   const mu=Math.min(1.35,X-.05),mv=Math.min(1.35,Z-.05)
   U=gu>gv?Math.sign(u)*(X-mu):Math.max(-X+Math.min(.6,X-.05),Math.min(X-Math.min(.6,X-.05),u))
   V=gu>gv?Math.max(-Z+Math.min(.6,Z-.05),Math.min(Z-Math.min(.6,Z-.05),v)):Math.sign(v)*(Z-mv)
  }
  const to=town.world(p.x+c*U+s*V,p.z-s*U+c*V),ex=to.x-q.x,ez=to.z-q.z,py=town.ground(to.x,to.z)
  if(py>top||py<=q.y+.55||ex*Math.sin(q.yaw)-ez*Math.cos(q.yaw)<.25*Math.hypot(ex,ez)||town.blocked(to.x,to.z))continue
  if(py<Math.min(p.y,p.end)-.08||py>Math.max(p.y,p.end)+.08)continue
  let clear=true;for(let i=1;i<=7;i++)if(town.blocked(q.x+ex*i/8,q.z+ez*i/8))clear=false
  if(clear)return {...to,y:py}
 }
 return null
}
// Check overhead space before unfolding. Never push a character through a
// ceiling, or trap them against a wall they already touch.
export function roomToRise(chart,land,q,target=0){
 if(q.deck||target>=posture(q))return true
 const next={...q,posture:target}
 const from=q.y+stature(q),top=q.y+stature(next)
 if(siteOver(q.x,q.z,from,top,land?.time??bridgeTime(land)?.time,land?.province?.sites?.state??land?.sites?.state))return false
 for(let y=top;y>from;y-=.16)if(chart.solid(q.x,y,q.z))return false
 return !land.builds.some(b=>b.done&&distance(b,q)<12&&structureCollision(b,next,.19)&&!structureCollision(b,q,.19))
}
