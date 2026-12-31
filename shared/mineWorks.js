import {checkStroke} from './digging.js'
import {deposit} from './resources.js'
import {poolAt} from './mineWater.js'
import {square,strokeLow,strokeHigh} from './lakeside.js'

// The same climb works from either end of a shaft. Find the first
// landing beside it with room for both feet and a head. Measure from
// rock again after the next stroke so a ladder can be lengthened.
const directions=[[0,-1],[1,0],[0,1],[-1,0]]
export function shaftLadder(chart,q){
 // Square to the shaft where it is dug square, and flat to the rock anywhere else.
 const [ax,az]=directions[Math.round(q.yaw*2/Math.PI)&3]
 return ladderOn(chart,q,ax,az)||ladderOn(chart,q,Math.sin(q.yaw),-Math.cos(q.yaw),true)
}
function ladderOn(chart,q,dx,dz,lean){
 const wall=chart.ray({x:q.x,y:q.y+1,z:q.z},{x:dx,y:0,z:dz},2.8)
 if(!wall)return
 if(lean){
  let u=0,w=0
  for(let i=0;i<24;i++){const t=i*Math.PI/12;if(chart.solid(wall.x+Math.sin(t)*.4,wall.y,wall.z+Math.cos(t)*.4)){u+=Math.sin(t);w+=Math.cos(t)}}
  const l=Math.hypot(u,w);if(l<1.5||(u*dx+w*dz)/l<.5)return
  dx=u/l;dz=w/l
 }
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
  // A number is never used twice, even after one has been taken out.
  v.shaftId=Math.max(v.shaftId||0,...list.map(l=>1+(+String(l.id).slice(6)||0)),list.length)
  list.push({...next,owner,id:'shaft:'+v.shaftId++})
 }
 return 'Ladder fitted · '+Math.round(next.y1-next.y0)+' m'
}

// A ladder stands on the floor. Dig that away and it goes down with it.
export function settleShafts(chart,v,e){
 for(const l of v.shafts||[]){
  if(Math.hypot(l.x-e.x,l.z-e.z)>e.r+.1||strokeLow(e)>=l.y0||strokeHigh(e)<l.y0-.1)continue
  const y=chart.floor(l.x,l.y0+.3,l.z)
  if(y<l.y0-.02&&y>l.y0-12){if(l.at===l.y0)l.at=y;l.y0=y}
 }
}
// Where a metre mark along the line is, and which way the rails run there.
// A line laid before there were bends is one straight piece.
export function trackAt(t,d){
 const l=t.pts
 if(!l)return {x:t.x+d*t.dx,y:t.y,z:t.z+d*t.dz,dx:t.dx,dz:t.dz,dy:0}
 const n=l.length-1,at=Math.max(0,Math.min(n,d)),i=Math.min(n-1,Math.floor(at)),k=at-i
 const way=i=>{const a=l[Math.max(0,i-1)],b=l[Math.min(n,i+1)],r=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return [(b[0]-a[0])/r,(b[1]-a[1])/r,(b[2]-a[2])/r]}
 const a=l[i],b=l[i+1],u=way(i),v=way(i+1),x=u[0]+(v[0]-u[0])*k,z=u[2]+(v[2]-u[2])*k,r=Math.hypot(x,z)||1
 return {x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,z:a[2]+(b[2]-a[2])*k,dx:x/r,dz:z/r,dy:u[1]+(v[1]-u[1])*k}
}
export const trackCost=length=>({wood:2+Math.ceil(length/4),ore:1+Math.ceil(length/8)})
// Track is laid a piece at a time. Each piece goes on from the last one.
export const longestTrack=48,longestLine=160,trackSection=4
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// Lay it out from the point aimed at, in any direction. It keeps to the
// middle of the passage, round its bends and over an easy slope, and stops
// before a step, a low roof or anything that stands in the way.
export function trackPlan(chart,v,q,aim){
 const start=aim||{x:q.x,z:q.z,yaw:q.yaw},most=Math.max(3,Math.min(longestTrack,Math.round(start.most||longestTrack)))
 let from,yaw=start.yaw,x=start.x,z=start.z,y=chart.floor(x,q.y+.5,z)
 // Near the far end of a line, or anywhere just ahead of it, it is that line that
 // goes on, bending towards the point aimed at.
 let nearest=Infinity
 for(const t of v.mineRails||[]){
  const e=trackAt(t,t.length),gap=Math.hypot(e.x-start.x,e.z-start.z)
  if(gap>trackSection+1||gap>=nearest||Math.abs(e.y-q.y)>2.2||t.length>=longestLine-2)continue
  const way=Math.atan2(e.dx,-e.dz),to=Math.atan2(start.x-e.x,e.z-start.z)
  if(gap>1.7&&Math.abs(wrap(to-way))>1)continue
  const turn=wrap((gap>1.2&&Math.abs(wrap(to-way))<1?to+(start.turn||0):start.yaw)-way)
  if(Math.abs(turn)>2)continue
  nearest=gap;from=t;x=e.x;y=e.y;z=e.z;yaw=way+Math.max(-.6,Math.min(.6,turn))
 }
 const stop=trackStop(chart,v,q,from)
 if(!from){const why=stop(x,y,z,yaw);if(why||Math.abs(y-q.y)>1.4)return why||'Aim at the tunnel floor'}
 const pts=[[x,y,z]],limit=from?Math.min(most,longestLine-from.length):most
 const open=(x,y,z)=>!chart.solid(x,y,z)
 let why=''
 for(let i=0;i<limit;i++){
  let best=-1e9,next;why=''
  for(let k=0;k<=8;k++){
   const turn=(k%2?-1:1)*Math.ceil(k/2)*.13,a=yaw+turn,s=Math.sin(a),c=-Math.cos(a),X=x+s,Z=z+c,Y=chart.floor(X,y+.35,Z)
   if(Math.abs(Y-y)>.32){why||='The floor has a step here';continue}
   const no=stop(X,Y,Z,a);if(no){why=no;continue}
   let ahead=0;while(ahead<4&&open(X+s*(ahead+.8),Y+1,Z+c*(ahead+.8)))ahead+=.8
   let left=0,right=0
   while(left<1.6&&open(X+c*(.6+left),Y+.9,Z-s*(.6+left)))left+=.2
   while(right<1.6&&open(X-c*(.6+right),Y+.9,Z+s*(.6+right)))right+=.2
   // Straight on where there is room. In a hall nobody wants it to wander.
   const score=ahead*.55+Math.min(left,right)*.8-Math.abs(turn)*1.15-Math.abs(Y-y)*.8
   if(score>best){best=score;next=[X,Y,Z,a]}
  }
  if(!next)break
  ;[x,y,z,yaw]=next;pts.push([x,y,z])
 }
 const length=pts.length-1
 if(length<(from?1:3))return why||'There is no room for track here'
 for(const p of pts)for(let i=0;i<3;i++)p[i]=Math.round(p[i]*1000)/1000
 const cost=trackCost(from?from.length+length:length),had=from?trackCost(from.length):{wood:0,ore:0}
 return {length,pts,from,why:length<limit?why:'',wood:cost.wood-had.wood,ore:cost.ore-had.ore}
}
// What keeps a sleeper from lying here, or nothing.
function trackStop(chart,v,q,own){
 const near=(o,r)=>Math.hypot(o.x-q.x,o.z-q.z)<r
 const rails=(v.mineRails||[]).filter(t=>near(t,220)),shafts=(v.shafts||[]).filter(t=>near(t,60)),props=(v.mineProps||[]).filter(t=>near(t,60)),builds=v.builds.filter(o=>o.kind!=='deck'&&!Number.isFinite(o.hook)&&near(o,60))
 return (a,y,b,yaw)=>{
  if(chart.source.height(a,b)<y+2)return 'Track is laid underground'
  const s=Math.sin(yaw),c=-Math.cos(yaw)
  if([-.55,0,.55].some(w=>[.36,1,1.9].some(h=>chart.solid(a-w*c,y+h,b+w*s))))return 'The passage is too narrow or too low'
  if(rails.some(t=>t===own?t.length>4&&[...Array(t.length-3).keys()].some(i=>{const p=trackAt(t,i);return Math.abs(p.y-y)<2&&Math.hypot(p.x-a,p.z-b)<1.1}):trackDistance(t,a,b,y)<1.1))return 'There is track here already'
  if(shafts.some(t=>y>=t.y0-.5&&y<t.y1+.5&&Math.hypot(a-t.x,b-t.z)<1.3))return 'Keep clear of the ladder'
  if(props.some(p=>Math.hypot(p.x-a,p.y-y,p.z-b)<1))return 'A prop stands in the way'
  if(builds.some(o=>Math.abs(o.y-y)<2&&Math.hypot(o.x-a,o.z-b)<(o.kind==='torch'||o.kind==='lamp'?.8:2)))return 'Something stands in the way'
  return ''
 }
}

export const liftAt=(v,q)=>v.shafts?.find(l=>Math.abs(l.y0-q.y)<.6&&Math.hypot(l.x-q.x,l.z-q.z)<1.9&&Math.cos(l.yaw-q.yaw)>.7)
// Where a prop would stand: at the point aimed at, or a step ahead.
export function propPlan(chart,v,q,aim){
 const [dx,dz]=directions[Math.round(q.yaw*2/Math.PI)&3]
 const x=aim?.x??q.x+dx*1.4,z=aim?.z??q.z+dz*1.4,y=chart.floor(x,q.y+.3,z),far=Math.hypot(x-q.x,z-q.z)
 const top=chart.ray({x,y:y+.1,z},{x:0,y:1,z:0},7),plan={x,y,z,h:top?top.y-y:2.4},no=error=>({...plan,error})
 if(Math.abs(y-q.y)>1.2||!top||top.y<y+1.9||far>.1&&chart.ray({x:q.x,y:q.y+1,z:q.z},{x:x-q.x,y:y-q.y,z:z-q.z},far+.12))return no('Aim at a clear spot under the roof')
 if(far<.55)return no('Take a step back')
 if(v.mineRails?.some(t=>trackDistance(t,x,z,y)<1)||v.shafts?.some(t=>y>=t.y0-.5&&y<t.y1+.5&&Math.hypot(x-t.x,z-t.z)<.9))return no('Leave the passage clear')
 if(v.mineProps?.some(p=>Math.hypot(p.x-x,p.y-y,p.z-z)<1))return no('There is a prop here already')
 return plan
}

export function fitMine(chart,v,q,mode,owner,pay,occupied=()=>false,aim){
 if(mode==='ladder')return fitShaft(chart,v,q,owner,pay)
 if(mode==='hoist'){
  const l=liftAt(v,q)
  if(!l)return 'Face the foot of a shaft ladder'
  if(l.hoist)return 'There is a lift here already'
  if(!pay({wood:5,ore:3,tools:1}))return 'The lift needs 5 timber, 3 iron and a tool'
  l.hoist=true;l.at=l.y0
  return 'Lift ready · Ride with your cargo'
 }
 if(mode==='prop'){
  const plan=propPlan(chart,v,q,aim)
  if(plan.error)return plan.error
  const {x,y,z,h}=plan
  if(occupied(x,y,z))return 'Leave the passage clear'
  if(!pay({wood:2}))return 'A prop needs 2 timber'
  const props=v.mineProps??=[]
  props.push({x,y,z,h,owner})
  return 'Roof propped'
 }
 if(mode!=='track')return
 const plan=trackPlan(chart,v,q,aim)
 if(typeof plan==='string')return plan
 const {wood,ore,length,pts,from}=plan
 if(from&&from.owner!==owner&&!aim?.may?.(from.owner))return 'This track is not shared with you'
 if(!pay({wood,ore}))return 'Track and cart need '+wood+' timber and '+ore+' iron'
 const tracks=v.mineRails??=[]
 if(from){
  const old=from.pts||Array.from({length:Math.round(from.length)+1},(_,i)=>{const p=trackAt(from,i);return [p.x,p.y,p.z]})
  from.pts=[...old,...pts.slice(1)];from.length=from.pts.length-1
  return 'Track goes on · '+from.length+' m'
 }
 const [x,y,z]=pts[0],way=trackAt({pts},0)
 v.railId=(v.railId||0)+1
 tracks.push({x,y,z,dx:way.dx,dz:way.dz,length,pts,owner,id:'track:'+v.railId,at:0})
 return 'Cart ready · '+length+' m of track'
}

export function trackDistance(t,x,z,y){
 if(!t.pts){
  if(y!==undefined&&Math.abs(t.y-y)>=2)return Infinity
  const d=Math.max(0,Math.min(t.length,(x-t.x)*t.dx+(z-t.z)*t.dz))
  return Math.hypot(x-t.x-t.dx*d,z-t.z-t.dz*d)
 }
 let best=Infinity
 if(Math.hypot(x-t.x,z-t.z)>t.length+8)return best
 for(let i=1;i<t.pts.length;i++){
  const a=t.pts[i-1],b=t.pts[i]
  if(y!==undefined&&Math.abs(a[1]-y)>=2)continue
  const u=b[0]-a[0],w=b[2]-a[2],k=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[2])*w)/(u*u+w*w||1)))
  best=Math.min(best,Math.hypot(x-a[0]-u*k,z-a[2]-w*k))
 }
 return best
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
 if(!refund(track?trackCost(part.length):{wood:2}))return 'Make room in your pack first'
 list.splice(list.indexOf(part),1)
 return track?'Track packed':'Prop packed'
}

// Everything fitted by hand below comes out again, wherever along it one stands.
// What one looks at in the building view, nearest first.
export function mineGear(v){
 const list=[]
 for(const l of v.shafts||[])list.push({gear:'ladder',id:l.id,owner:l.owner,part:l,name:l.hoist?'Lift and ladder':'Ladder',refund:{wood:Math.ceil((l.y1-l.y0)/5)+(l.hoist?5:0),...l.hoist&&{ore:3,tools:1}}})
 for(const t of v.mineRails||[])list.push({gear:'track',id:t.id,owner:t.owner,part:t,name:'Track and cart · '+t.length+' m',refund:trackCost(t.length)})
 for(const p of v.mineProps||[])list.push({gear:'prop',id:'prop:'+[p.x,p.y,p.z].map(n=>n.toFixed(2)).join('/'),owner:p.owner,part:p,name:'Roof prop',refund:{wood:2}})
 return list
}
export function* gearPoints({gear,part:o},eye,far=16){
 const near=(x,y,z)=>Math.hypot(x-eye.x,y-eye.y,z-eye.z)<far
 if(gear==='track'){
  if(Math.hypot(o.x-eye.x,o.z-eye.z)>o.length+far)return
  for(let i=0;i<=o.length*2;i++){const p=trackAt(o,i/2);if(near(p.x,p.y,p.z))yield [p.x,p.y+.15,p.z]}
 }else if(Math.hypot(o.x-eye.x,o.z-eye.z)<far){
  const [a,b]=gear==='prop'?[o.y,o.y+o.h]:[Math.max(o.y0,eye.y-far),Math.min(o.y1+1,eye.y+far)]
  for(let y=a;y<=b;y+=.3)yield [o.x,y,o.z]
 }
}
export function gearAim(v,eye,dir,limit=16){
 let best,least=limit
 for(const g of mineGear(v))for(const [x,y,z] of gearPoints(g,eye,limit)){
  const a=x-eye.x,b=y-eye.y,c=z-eye.z,d=a*dir.x+b*dir.y+c*dir.z
  if(d<.25||d>=least||Math.hypot(a-d*dir.x,b-d*dir.y,c-d*dir.z)>(g.gear==='prop'?.25:.5))continue
  least=d;best={...g,d}
 }
 return best
}
export function unfit(v,q,id,may,people,refund){
 const g=mineGear(v).find(g=>g.id===id);if(!g)return
 if(!may(g.owner))return 'Only its builder and their clan can take this out'
 let near=false;for(const _ of gearPoints(g,{x:q.x,y:q.y+1.5,z:q.z},18)){near=true;break}
 if(!near)return 'Step closer'
 if(people.some(p=>p.travel?.rung?.id===id))return 'Somebody is on it'
 if(!refund(g.refund))return 'Make room in your pack first'
 const list=g.gear==='ladder'?v.shafts:g.gear==='track'?v.mineRails:v.mineProps
 list.splice(list.indexOf(g.part),1)
 return g.name.split(' · ')[0]+' taken out · Materials returned'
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
    const q=trackAt(t,i)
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
  const p=trackAt(t,i),at={x:p.x,y:p.y+1,z:p.z}
  const wall=chart.ray(at,{x:-side*p.dz,y:0,z:side*p.dx},2.45)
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
 const d=freightAt(t,time),p=trackAt(t,d),along=Math.atan2(-p.dx,-p.dz)
 const reach=Math.max(.6,Math.min(1.34,c.reach-.96))
 const x=p.x-side*p.dz*reach,z=p.z+side*p.dx*reach
 if(stage==='pick'){
  const step=c.aside!==undefined?c.step*Math.max(0,Math.min(1,(time-c.aside)*3,1+(c.wait-time)*3)):0
  return {x:x+p.dx*step,y:p.y,z:z+p.dz*step,dx:p.dx,dz:p.dz,a:Math.atan2(side*p.dz,-side*p.dx),pick:c.aside===undefined,step}
 }
 if(stage==='cart')return {x:p.x,y:p.y+.51,z:p.z,a:along+(t.freight?.loaded?Math.PI:0),sit:true}
 const out=stage==='out',f=Math.max(0,Math.min(1,elapsed/c.duration)),k=out?f:1-f
 return {x:l.x+(x-l.x)*k,y:t.y+(p.y-t.y)*k,z:l.z+(z-l.z)*k,a:Math.atan2(l.x-x,l.z-z)+(out?0:Math.PI),walk:true}
}
