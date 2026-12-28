// A house somebody has drawn for themselves, bay by bay, is a real building as
// soon as it is closed and roofed. What it is for depends on what stands in it.
import {opposite,slotFor} from './joinery.js'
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
export function rooms(builds,{wet=()=>false,ground}={}){
 const bays=builds.filter(b=>b.kind==='deck'&&b.done&&b.joinery&&(b.joinery.roof||[0,1,2,3].some(r=>['wall','window','door'].includes(b.joinery['e0'+r]?.kind)))),left=new Set(bays),out=[]
 const edge=(b,level,r)=>{const slot=slotFor('edge',level,r),far=opposite(builds,b,slot);return {part:b.joinery?.[slot]||far?.b.joinery?.[far.slot],next:far?.b}}
 for(const start of bays){
  if(!left.has(start))continue
  left.delete(start);const list=[start]
  // Rooms run on wherever two bays meet without a solid wall between them.
  for(const b of list)for(let r=0;r<4;r++){const {part,next}=edge(b,0,r);if(next&&left.has(next)&&!['wall','window'].includes(part?.kind)){left.delete(next);list.push(next)}}
  const has=new Set(list),doors=[];let gaps=0,open=0,lofts=0
  for(const b of list){
   if(!b.joinery.roof)open++
   if(b.joinery.loft)lofts++
   for(let r=0;r<4;r++){
    const {part,next}=edge(b,0,r),k=part?.kind,[dx,dz]=dirs[(b.r+r)&3]
    if(!has.has(next)){
     if(!['wall','window','door','arch'].includes(k))gaps++
     if(k==='door'||k==='arch'){
      const o={x:b.x+dx*2.15,z:b.z+dz*2.15},deck=builds.find(q=>q.kind==='deck'&&q.done&&q!==b&&abs(q.x-o.x)<1.5&&abs(q.z-o.z)<1.5&&abs(q.y-b.y)<.9)
      doors.push({b,r,x:o.x,z:o.z,in:{x:b.x+dx*.7,z:b.z+dz*.7},a:atan2(dx,dz),ok:!!deck||!ground||abs(ground(o.x,o.z)-b.y)<1.15})
     }
    }
    if(b.joinery.loft){const up=edge(b,1,r);if(!(has.has(up.next)&&up.next.joinery.loft)&&!['wall','window'].includes(up.part?.kind))gaps++}
   }
  }
  doors.sort((a,b)=>b.ok-a.ok)
  const things=list.flatMap(b=>(b.furniture||[]).map(f=>({...f,y:b.y}))),kinds=new Set(things.map(f=>f.kind)),n=k=>things.filter(f=>f.kind===k).length
  const id=-min(...list.map(b=>b.id)),x=list.reduce((s,b)=>s+b.x,0)/list.length,z=list.reduce((s,b)=>s+b.z,0)/list.length
  const ready=!gaps&&!open&&doors.some(d=>d.ok),beds=min(list.length*2+lofts,things.reduce((s,f)=>s+(sleeps[f.kind]||0),0)),wetness=list.some(b=>wet(b.x,b.z)||dirs.some(([dx,dz])=>wet(b.x+dx*8,b.z+dz*8)))
  const as=Object.keys(uses).find(k=>{const u=uses[k];return u.from.some(f=>kinds.has(f))&&(!u.water||wetness)&&(!u.seats||things.filter(f=>seats.includes(f.kind)).length>=u.seats)})
  const u=uses[as],comfort=min(12,[...kinds].reduce((s,k)=>s+(furniture[k]?.comfort||0),0))
  const xs=list.map(b=>b.x),zs=list.map(b=>b.z)
  out.push({id,kind:'room',as:as||(beds?'cottage':''),name:u?.name||(beds?(list.length>4?'House':'Cottage'):'Empty house'),bays:list,gaps,open,doors,things,ready,done:ready&&!!(beds||u),x,z,y:start.y,r:0,
   w:max(...xs)-min(...xs)+3,d:max(...zs)-min(...zs)+3,beds,comfort,role:{group:u?.group||'home',beds,job:u?.job,jobs:u?.jobs||0,comfort:round(comfort/3)+(u?.comfort||0)}})
 }
 return out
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
 return [o.beds?o.beds+(o.beds===1?' bed':' beds')+' · heated with timber':'',o.role.jobs?'work for '+o.role.jobs:'','comfort '+o.comfort].filter(Boolean).join(' · ')
}
// Each mattress faces the furniture's own front, independently of the bay.
export function mattress(room,index){
 for(const f of room.things){
  const n=sleeps[f.kind]||0
  if(index<n)return {...f,r:(f.r+3)&3,spot:[-1,n===1?0:index?.27:-.27,n===1?.48:.61],width:n===1?.84:.54}
  index-=n
 }
}
const front=f=>{const [x,z]=dirs[f.r&3];return [x,z]}
// Where to stand to use what is in a house, looking at it.
export function stationsOf(o){
 const want=[...(uses[o.as]?.from||[]),'supper','table','bench','kiln','chest'],list=[]
 for(const k of new Set(want))for(const f of o.things)if(f.kind===k){const [x,z]=front(f),d=(furniture[k].d/2)+.42;list.push({x:f.x+x*d,z:f.z+z*d,a:atan2(x,z),of:k})}
 return list
}
// The step outside, for any building with a door.
export const stepOf=o=>{const d=o.doors?.find(d=>d.ok)||o.doors?.[0];return d?{x:d.x,z:d.z,a:d.a,in:d.in}:null}
export const nearHouse=(list,p,r=3)=>list.map(o=>({o,d:min(...o.bays.map(b=>hypot(b.x-p.x,b.z-p.z)))})).filter(q=>q.d<r).sort((a,b)=>a.d-b.d)[0]?.o
