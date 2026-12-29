// A house somebody has drawn for themselves, bay by bay, is a real building as
// soon as it is closed and roofed. What it is for depends on what stands in it.
import {bays as laid,opposite,slotFor,isWall,shuts,isLong,roofLevel,roofOver,housed,floors,storeys,lift} from './joinery.js'
import {furniture} from './workshop.js'
const {abs,min,max,round,hypot,atan2}=Math
const dirs=[[0,1],[1,0],[0,-1],[-1,0]]
export const uses={
 kitchen:{name:'Cookhouse',job:'cook',jobs:1,from:['pot'],group:'work'},
 smithy:{name:'Forge',job:'smith',jobs:1,from:['kiln','bench'],group:'work'},
 shop:{name:'Joiner’s shop',job:'carpenter',jobs:2,from:['table'],group:'work'},
 tavern:{name:'Tavern',job:'keeper',jobs:1,from:['supper'],group:'comfort',seats:3,comfort:8},
 fishery:{name:'Boathouse',job:'fisher',jobs:2,from:['chest','cabinet'],group:'work',water:true},
 store:{name:'Storehouse',from:['chest','cabinet'],group:'work'}
}
const seats=['stool','seat','settee','throne'],sleeps={cot:1,bed:2}
// Every house among these buildings. `wet` tells whether a point is over water.
// A house is a run of rooms on any storey, closed all round and to the sky, and
// whatever other rooms one gets to from it by a door. A verandah is not one of them.
export function rooms(builds,{wet=()=>false,ground}={}){
 const at=laid(builds),decks=builds.filter(b=>b.kind==='deck'&&b.done&&b.joinery),cells=new Map(),out=[]
 const edge=(b,l,r)=>{const slot=slotFor('edge',l,r),far=opposite(at,b,slot),[dx,dz]=dirs[(b.r+r)&3],q=at(b.x+dx*3,b.z+dz*3);return {part:b.joinery?.[slot]||far?.b.joinery?.[far.slot],next:q&&abs(q.y-b.y)<.02?q:far?.b}}
 const cell=(b,l)=>b&&cells.get(b.id*4+l)
 for(const b of decks)for(let l=0;l<storeys;l++)if(housed(b,l)||!l&&[0,1,2,3].some(r=>isWall(b.joinery['e0'+r]?.kind)))cells.set(b.id*4+l,{b,l,roofed:housed(b,l)})
 // Where the roof comes down to the floor no wall is wanted.
 const eaves=(b,l,r)=>{const o=b.joinery.roof;if(!o||!isLong(o.kind)||roofLevel(b.joinery)!==l)return false;const [dx,dz]=dirs[(b.r+r)&3];return [-1.4,1.4].every(u=>roofOver(b,b.x+dx*1.5+dz*u,b.z+dz*1.5+dx*u)<lift*l+.2)}
 const chambers=[]
 for(const first of cells.values()){
  if(first.of)continue
  const c={cells:[first],gaps:0,open:0,walls:0,next:new Set()};first.of=c;chambers.push(c)
  for(const o of c.cells){
   const {b,l}=o,take=q=>{if(q&&!q.of){q.of=c;c.cells.push(q)}}
   if(!o.roofed)c.open++
   // Up and down wherever there is no floor between, or a stair through it.
   if(l&&(b.joinery[floors[l-1]]?.kind==='stairs'||!b.joinery[floors[l-1]]))take(cell(b,l-1))
   if(l<3&&(b.joinery[floors[l]]?.kind==='stairs'||!b.joinery[floors[l]]))take(cell(b,l+1))
   for(let r=0;r<4;r++){const {part,next}=edge(b,l,r);if(!isWall(part?.kind))take(cell(next,l))}
  }
 }
 for(const c of chambers)for(const {b,l} of c.cells)for(let r=0;r<4;r++){
  const {part,next}=edge(b,l,r),q=cell(next,l)
  if(isWall(part?.kind)){c.walls++;if(q&&q.of!==c&&!shuts(part.kind))c.next.add(q.of)}
  else if(!q&&!eaves(b,l,r))c.gaps++
 }
 const closed=c=>!c.gaps&&!c.open,seen=new Set()
 for(const start of chambers){
  if(seen.has(start))continue
  seen.add(start);const set=[start]
  if(closed(start))for(const c of set)for(const q of c.next)if(!seen.has(q)&&closed(q)){seen.add(q);set.push(q)}
  const inside=new Set(set.flatMap(c=>c.cells)),list=[...new Set(set.flatMap(c=>c.cells.filter(q=>!q.l).map(q=>q.b)))]
  // What is open on more sides than it is closed, next to a house, is its verandah.
  const gaps=set.reduce((n,c)=>n+c.gaps,0),open=set.reduce((n,c)=>n+c.open,0)
  if(!list.length||gaps>1&&gaps>=set.reduce((n,c)=>n+c.walls,0)*.5&&[...start.next].some(closed)||!start.walls)continue
  const doors=[],lofts=[...inside].filter(q=>q.l&&q.b.joinery[floors[q.l-1]]).length
  for(const b of list)for(let r=0;r<4;r++){
   const {part,next}=edge(b,0,r),k=part?.kind,[dx,dz]=dirs[(b.r+r)&3]
   if(k!=='door'&&k!=='arch'||inside.has(cell(next,0)))continue
   const o={x:b.x+dx*2.15,z:b.z+dz*2.15},deck=builds.find(q=>q.kind==='deck'&&q.done&&q!==b&&abs(q.x-o.x)<1.5&&abs(q.z-o.z)<1.5&&abs(q.y-b.y)<.9)
   doors.push({b,r,x:o.x,z:o.z,in:{x:b.x+dx*.7,z:b.z+dz*.7},a:atan2(dx,dz),ok:!!deck||!ground||abs(ground(o.x,o.z)-b.y)<1.15})
  }
  doors.sort((a,b)=>b.ok-a.ok)
  const things=list.flatMap(b=>[...(b.furniture||[]).map(f=>({...f,y:b.y})),...Object.entries(b.upper||{}).flatMap(([l,list])=>list.map(f=>({...f,y:b.y+lift*l})))]),kinds=new Set(things.map(f=>f.kind))
  const id=-min(...list.map(b=>b.id)),x=list.reduce((s,b)=>s+b.x,0)/list.length,z=list.reduce((s,b)=>s+b.z,0)/list.length
  const cap=list.length*2+lofts,ownBeds=min(cap,things.reduce((s,f)=>s+(f.keep?sleeps[f.kind]||0:0),0))
  const beds=min(max(0,cap-ownBeds),things.reduce((s,f)=>s+(!f.keep?sleeps[f.kind]||0:0),0)),hasBed=beds+ownBeds>0
  const ready=!gaps&&!open&&doors.some(d=>d.ok),wetness=list.some(b=>wet(b.x,b.z)||dirs.some(([dx,dz])=>wet(b.x+dx*8,b.z+dz*8)))
  const as=Object.keys(uses).find(k=>{const u=uses[k];return u.from.some(f=>kinds.has(f))&&(!u.water||wetness)&&(!u.seats||things.filter(f=>seats.includes(f.kind)).length>=u.seats)})
  const u=uses[as],comfort=min(12,[...kinds].reduce((s,k)=>s+(furniture[k]?.comfort||0),0))
  const lodge=hasBed&&list.length>=8&&beds+ownBeds>=4
  const xs=list.map(b=>b.x),zs=list.map(b=>b.z)
  out.push({id,kind:'room',as:as||(lodge?'lodge':hasBed?'cottage':''),lodge,name:lodge?'Lodge':(u?.name||(hasBed?(list.length>4?'House':'Cottage'):'Empty house')),bays:list,gaps,open,doors,things,ready,done:ready&&!!(hasBed||u),x,z,y:list[0].y,r:0,
   w:max(...xs)-min(...xs)+3,d:max(...zs)-min(...zs)+3,beds,ownBeds,comfort,role:{group:u?.group||'home',beds,job:u?.job,jobs:u?.jobs||0,comfort:round(comfort/3)+(u?.comfort||0)}})
 }
 return out
}
export function roomMap(builds,opts){
 const map=new Map()
 for(const o of rooms(builds,opts))if(o.done)for(const b of o.bays)map.set(b.id,o)
 return map
}
export function buildName(builds,b,plans,opts){
 if(!b)return ''
 if(b.name)return b.name
 if(b.kind==='deck'&&b.done){const o=roomMap(builds,opts).get(b.id);if(o)return o.name}
 return plans[b.kind]?.name||'Outpost'
}
// What is still missing, in the order one would put it right.
export function roomNews(o){
 if(!o)return ''
 const list=[]
 if(o.gaps)list.push(o.gaps===1?'one gap in the walls':o.gaps+' gaps in the walls')
 if(o.open)list.push(o.open===1?'one bay without a roof':o.open+' bays without a roof')
 if(!o.doors.length)list.push('no door');else if(!o.doors.some(d=>d.ok))list.push('nobody can reach the door. Lay a deck or build lower')
 if(list.length)return list.join(' · ')
 if(!o.done)return 'Closed and dry. A cot makes it a home, a crafting table a joiner’s shop, a range a cookhouse.'
 const bedText=o.beds&&o.ownBeds?o.beds+(o.beds===1?' resident bed':' resident beds')+' · your bed':o.beds?o.beds+(o.beds===1?' bed':' beds')+' · heated with timber':o.ownBeds?'your bed · heated with timber':''
 return [bedText,o.role.jobs?'work for '+o.role.jobs:'','comfort '+o.comfort].filter(Boolean).join(' · ')
}
// Each mattress faces the furniture's own front, independently of the bay.
export function mattress(room,index,q,mates){
 const slots=[]
 for(const f of room.things){
  const n=sleeps[f.kind]||0
  if(!n||f.keep)continue
  for(let k=0;k<n;k++)slots.push({f,k,n,owner:k===0?f.for:undefined})
 }
 const spot=s=>s&&{...s.f,r:(s.f.r+3)&3,spot:[-1,s.n===1?0:s.k?.27:-.27,s.n===1?.48:.61],width:s.n===1?.84:.54}
 if(q){
  const direct=slots.find(s=>s.owner===q.id)
  if(direct)return spot(direct)
  const list=mates?.length?mates:[q]
  const taken=new Set(slots.filter(s=>s.owner&&list.some(o=>o.id===s.owner)))
  const free=slots.filter(s=>!taken.has(s))
  const others=list.filter(o=>!slots.some(s=>s.owner===o.id))
  const at=others.indexOf(q)
  return at>=0?spot(free[at]):undefined
 }
 return spot(slots[index])
}
const front=f=>{const [x,z]=dirs[f.r&3];return [x,z]}
// Where a resident sits indoors in the evening: a chair if there is one, else the edge of their bed.
export function seatOf(room,q){
 const chairs=room.things.filter(f=>seats.includes(f.kind)&&abs(f.y-room.y)<.1)
 if(chairs.length){
  const f=chairs[(q?.id||0)%chairs.length],[fx,fz]=front(f)
  return {x:f.x,z:f.z,a:atan2(-fx,-fz),stand:{x:f.x+fx*.55,z:f.z+fz*.55}}
 }
 const bed=(q&&room.things.find(f=>sleeps[f.kind]&&!f.keep&&f.for===q.id&&abs(f.y-room.y)<.1))||room.things.find(f=>sleeps[f.kind]&&!f.keep&&abs(f.y-room.y)<.1)
 if(!bed)return null
 const [fx,fz]=front(bed),s1=[-fz,fx],s2=[fz,-fx],ref=stepOf(room)?.in||room
 const [sx,sz]=hypot(bed.x+s1[0]-ref.x,bed.z+s1[1]-ref.z)<=hypot(bed.x+s2[0]-ref.x,bed.z+s2[1]-ref.z)?s1:s2
 const hw=furniture[bed.kind].w/2
 return {x:bed.x+sx*(hw-.12),z:bed.z+sz*(hw-.12),a:atan2(-sx,-sz),stand:{x:bed.x+sx*(hw+.36),z:bed.z+sz*(hw+.36)}}
}
// Where to stand to use what is in a house, looking at it.
export function stationsOf(o){
 const want=[...(uses[o.as]?.from||[]),'supper','table','bench','kiln','chest'],list=[]
 for(const k of new Set(want))for(const f of o.things)if(f.kind===k&&f.y===o.y){const [x,z]=front(f),d=(furniture[k].d/2)+.42;list.push({x:f.x+x*d,z:f.z+z*d,a:atan2(x,z),of:k})}
 return list
}
// The step outside, for any building with a door.
export const stepOf=o=>{const d=o.doors?.find(d=>d.ok)||o.doors?.[0];return d?{x:d.x,z:d.z,a:d.a,in:d.in}:null}
export const nearHouse=(list,p,r=3)=>list.map(o=>({o,d:min(...o.bays.map(b=>hypot(b.x-p.x,b.z-p.z)))})).filter(q=>q.d<r).sort((a,b)=>a.d-b.d)[0]?.o
const compass16=['north','north-northeast','northeast','east-northeast','east','east-southeast','southeast','south-southeast','south','south-southwest','southwest','west-southwest','west','west-northwest','northwest','north-northwest']
// One-line direction to a player-built lodge near a roadside stop, live from the save.
export function nearbyLodge(builds,at,opts={}){
 if(!builds?.length||!at)return null
 const far=opts.range??500;let best=null
 for(const o of rooms(builds,opts)){
  if(!o.done||!o.lodge)continue
  const d=hypot(o.x-at.x,o.z-at.z)
  if(d<=far&&(!best||d<best.d))best={room:o,d}
 }
 if(!best)return null
 const o=best.room,b=atan2(o.x-at.x,-(o.z-at.z)),dir=compass16[((round(b*8/Math.PI)%16)+16)%16],m=max(20,round(best.d/10)*10)
 return {room:o,distance:best.d,dir,line:`If it’s the big lodge you’re looking for, it’s about ${m} m ${dir} from here — mine is just the griddle.`}
}
