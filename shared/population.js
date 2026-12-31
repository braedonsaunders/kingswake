import {boatAt} from './getaway.js'
import {seeded} from './rules.js'
// Add a cast here once, on the lake, never in the scenery builder.
// cast({id,x,z,r,yaw,y,people,pose}) takes the place frame and its radius.
// Give each person a permanent local id, as, seed and role. Keys are place.id.
// Mark kids with kid:true and recurring characters with saved:true.
// Optional name, size, look, hat, friend and prop travel with the person.
// pose(person,lakeSeconds,out) writes local x,z,a,clip,run,prop or returns false.
// Zero faces local +Z. Supply y above the origin or omit it for terrain + rise.
// route([[0,0],[3,4]],1.2,-1) returns a pose. Phase and stride are metres.
// Use stand, queue, orbit, dancePair, seat or workCycle for the other jobs.
// Leave reactions, clearance, contact, conversation and drawing to the drivers.
import {postCasts} from './postPeople.js'
import {floatingPose} from './floatingDeck.js'
import {campCasts,castaways} from './campCasts.js'
import {airPeople} from './airPeople.js'
import {packetCasts} from './packetPeople.js'
import {cityCasts} from './cityPopulation.js'
import {streetTime,stopped} from './rounds.js'
import {yardCasts} from './yardCasts.js'
import {deckCasts} from './deckCasts.js'
import {villageCasts} from './villageCasts.js'
import {sites,siteById,floatPose} from './sites.js'
import {fairWatch,fairLife} from './fairLife.js'
import {women,child,absent,reactionAt} from './citizens.js'
import {stand,stepAside} from './populationMoves.js'
export * from './populationMoves.js'
const {cos,sin,hypot,floor,PI,atan2}=Math
const grid=new Map(),cell=192,index=(i,j)=>i+j*4096
export const casts=[]
const keys=new Set()
const walkers=new Set(['walk','run','crate','barrow','pail','shoulder','ledger','staff','haul'])
export function cast({id,x,z,r=30,yaw=0,y=0,people,pose=stand,site,prepare,village,deck,active,roster}){
 const c={id,x,z,r,yaw,y,site,people,pose,prepare,village,deck,active,roster,c:cos(yaw),s:sin(yaw)}
 for(const p of people){
  const key=id+'.'+p.id
  if(!id||p.id==null||keys.has(key))throw Error('Invalid population key '+key)
  keys.add(key);p.key=key
 }
 casts.push(c)
 for(let i=floor((x-r)/cell);i<=floor((x+r)/cell);i++)for(let j=floor((z-r)/cell);j<=floor((z+r)/cell);j++){
  const k=index(i,j)
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(c)
 }
 return c
}
const air={id:'aloft',x:0,y:0,z:0,yaw:0,c:1,s:0,people:[],
 roster:(w,atlas,q,reach,players)=>airPeople(w,players,q,reach),
 pose(p,t,o){Object.assign(o,p.at);return true}}
const rescue={...air,id:'rescue',roster:(w,atlas,q,reach)=>castaways(w,q,reach)}
// A job owns the journey and the seat. An escort on foot can leave the
// route when startled. A passenger must stay with the moving vehicle.
const escorts={...air,id:'escort',roster(w,atlas,q,reach){
 const list=[]
 for(const [id,e] of Object.entries(w.province.jobs.escorts)){
  if(hypot(e.x-q.x,e.z-q.z)>reach+8)continue
  const mobile=!!(e.ride||e.boat),as=e.as||'clerk'
  list.push({id,key:'escort.'+id,role:'escort',as,name:e.name,size:women.has(as)?.95:1,
   saved:true,friend:true,seed:e.owner,mobile,walk:!mobile,detail:2,
   at:{x:e.x,y:mobile?e.y:undefined,z:e.z,a:PI-(e.yaw||0),
    clip:mobile?'sit':e.state==='scared'?'crouch':e.walk?'walk':'idle',run:w.time}})
 }
 return list
}}
const verge={...air,id:'verge',roster(w,atlas,q,reach){
 const {camp,verge:v,until}=w.quarrel
 if(!camp||until<=w.time||hypot(v.x-q.x,v.z-q.z)>reach+1)return []
 return [-1,1].map((side,i)=>({id:i,key:'verge.'+camp+'.'+i,seed:String(camp).length+i+81,as:'citizen',
  role:'traveller',saved:true,at:{x:v.x+side*cos(v.yaw)*.63,z:v.z-side*sin(v.yaw)*.63,
   a:v.yaw+side*1.08-PI,clip:'chat',prop:i?'sack':null}}))
}}
// Civilian yawls carry visitors only on the inbound leg. The coxswain
// stays with the hull. Thieves and raiders belong to the pursuit.
const yawls={...air,id:'yawl',roster(w,atlas,q,reach){
 const out=[]
 for(const h of w.province.holds){
  const b=w.province.hearths?.[h.id]?.boat
  if(!b||b.k==='raid'||b.k==='thief'||b.sunk||b.p.length<4)continue
  const at=boatAt(b,w.time)
  if(hypot(at.x-q.x,at.z-q.z)>reach+4)continue
  const a=-at.yaw+PI*Math.min(1,Math.max(0,(w.time-b.in-b.stay+3)/6)),c=cos(a),s=sin(a)
  function add(i,as,x,z,yaw){
   out.push({id:i,key:'yawl.'+h.id+'.'+b.at+'.'+i,seed:h.id*7+i,as,role:i?'visitor':'sailor',
    mobile:true,saved:true,walk:false,size:.96,at:{x:at.x+c*x+s*z,z:at.z-s*x+c*z,y:.06,a:a+yaw-PI,clip:'sit'}})
  }
  add(0,'sailor',.3,2.75,0)
  if(w.time>b.in)continue
  const r=seeded(floor(b.at)*7+3),n=b.k==='trade'?1:b.n
  r()
  for(let i=0;i<n;i++)add(i+1,r()<.5?'goodwife':'docker',i%2?.34:-.34,[-.1,-.45,1.1][i%3],i%2?.5:-.4)
 }
 return out
}}
export function castsNear(atlas,{x,z},reach=150,w){
 const out=[]
 for(let i=floor((x-reach)/cell);i<=floor((x+reach)/cell);i++)for(let j=floor((z-reach)/cell);j<=floor((z+reach)/cell);j++){
  const list=grid.get(index(i,j))
  if(list)for(const c of list)if(!out.includes(c)&&hypot(x-c.x,z-c.z)<=c.r+reach){
   if(c.active&&w&&!c.active(w))continue
   if(c.site?.crawler&&w){
    const f=floatPose(c.site,w.time,w.province?.sites?.state)
    if(hypot(x-f.x,z-f.z)>reach+80)continue
   }
   out.push(c)
  }
 }
 if(w){
  out.push(air)
  if(w.quarrel?.verge)out.push(verge)
  if(w.province?.holds?.length)out.push(yawls)
  if(w.province?.damageAtSea)out.push(rescue)
  if(w.province?.jobs?.escorts)out.push(escorts)
 }
 return out
}
// The same final placement on either side of the wire. Never modify a plan.
export function worldPose(c,p,w,atlas,o={},players,plan){
 if(c.prepare){
  plan??=c.prepare(w,atlas,players||[])
  p={...p,at:plan.get(p.id)}
 }
 o.at=p.at
 if(absent(w,p.key))return false
 o.y=undefined;o.rise=0;o.prop=null;o.clip='idle';o.run=w.time;o.key=p.key
 const law=w.province?.justice,hold=stopped(law,p.key,w.time)
 if(c.pose(p,streetTime(law,p.key,w.time),o)===false)return false
 const {x,z}=o
 if(c.deck||c.site?.settle?.floating){
  // Match the deck's YXZ rotation, including the heave at the outer rail.
  const f=c.deck?floatingPose(c.deck,w.time):floatPose(c.site,w.time,w.province?.sites?.state),h=o.y||0
  const u=cos(f.roll)*x-sin(f.roll)*h,v=sin(f.roll)*x+cos(f.roll)*h
  const a=cos(f.pitch)*z+sin(f.pitch)*v
  o.x=f.x+cos(f.yaw)*u-sin(f.yaw)*a;o.z=f.z+sin(f.yaw)*u+cos(f.yaw)*a
  o.y=f.y+cos(f.pitch)*v-sin(f.pitch)*z;o.a+=PI-f.yaw
 }else{
  o.x=c.x+c.c*x+c.s*z;o.z=c.z-c.s*x+c.c*z;o.a+=c.yaw+PI
 }
 const f=reactionAt(w,p.key)
 if(hold&&!f){o.a=hold.a;o.clip='chat';o.run=w.time}
 if(f&&f.ox==null){
  o.a=f.a;o.clip=f.clip;o.run=f.run;o.prop=null
 }else if(f){
  const u=f.returning||0
  const dx=o.x-f.ox-f.x,dz=o.z-f.oz-f.z
  o.x=f.ox+f.x+dx*u;o.z=f.oz+f.z+dz*u
  o.a=u?atan2(-dx,-dz):f.a;o.clip=u?'walk':f.clip;o.run=u?hypot(dx,dz)*u:f.run;o.prop=null
 }else if(players&&p.yield!==false&&!p.mobile&&walkers.has(o.clip)){
  for(const q of players){
   const foot=q.travel||q
   if(q.flight||foot.swim||foot.ride||Math.abs(o.x-foot.x)>1||Math.abs(o.z-foot.z)>1)continue
   const y=o.y==null?atlas.height(o.x,o.z):o.y+(c.site?.y??c.y)
   if(Math.abs(y-foot.y)<1.4)stepAside(o,foot,p.seed,.86)
  }
 }
 if(o.y==null){
  if(o.x!==o.gx||o.z!==o.gz||o.chart!==atlas){
   o.gx=o.x;o.gz=o.z;o.chart=atlas;o.ground=atlas.height(o.x,o.z)
  }
  o.y=o.ground+o.rise
 }else o.y+=c.site?.y??c.y
 return o
}

const fair=siteById.get('noelville-fairground')
cast({...fair,site:fair,people:fairWatch().map(p=>{
 const kid=child(p),woman=['goodwife','maid','crone','lass'].includes(p.as)
 const fortune=p.job==='silly-fortune'
 const hat=fortune?{name:'tuque',tint:0x47286a}:
  (p.role==='caller'||p.booth==='ring'||p.seed%4===0)&&!woman&&!kid?
   {name:'tuque',tint:[0x9b3126,0x294666,0x3b261b][p.seed%3]}:null
 return {...p,id:'fair'+p.id,kid,role:typeof p.role==='string'?p.role:p.job,
  as:woman?'goodwife':'citizen',look:{style:0},size:kid?.72:.94+p.seed%12*.01,hat,
  name:fortune?'Madame Celeste':undefined,saved:fortune,walk:p.booth==='cider'?false:p.walk,yield:!['barker','music'].includes(p.job),detail:2}
}),pose:fairLife})

postCasts(cast)
campCasts(cast)
packetCasts(cast)
cityCasts(cast)
const rlight=siteById.get('listing-range-light')
if(rlight){
 const slope=Math.tan(6*PI/180),leanY=(base,x)=>+(base-x*slope).toFixed(3)
 const rlightCrew=[
  {id:'ballast-fisher',as:'sailor',seed:61101,role:'ballast fisher',size:1.0,
   hat:{name:'tuque',tint:0x8e2c22},yield:false,detail:2,
   x:-5.72,y:leanY(1.68,-5.72)+1.02,z:3.85,a:PI/2,clip:'sit'},
  {id:'smoke-tender',as:'sailor',seed:61147,role:'smokehouse tender',size:.98,
   hat:{name:'tuque',tint:0x2b4534},detail:2,
   x:-4.45,y:leanY(1.68,-4.45),z:-2.05,a:atan2(-.35,-2.0),
   steps:[[6,'kindle'],[5,'tend']]},
  {id:'cellar-cooper',as:'artisan',seed:61189,role:'herring cooper',size:.99,
   detail:2,
   x:4.25,y:leanY(.996,4.25),z:-3.35,a:PI/2,
   steps:[[5,'hammer','mallet'],[4,'caulk','caulker']]}
 ]
 cast({...rlight,site:rlight,people:rlightCrew,pose:(p,t,o)=>{
  o.x=p.x;o.y=p.y;o.z=p.z;o.a=p.a;o.prop=null;o.run=t
  if(p.steps){
   const period=p.steps.reduce((n,[d])=>n+d,0)
   let u=((t+(p.seed%7))%period+period)%period
   for(const [d,clip,prop] of p.steps){
    if(u<d){o.clip=clip;o.prop=prop||null;o.run=u;return true}
    u-=d
   }
  }
  o.clip=p.clip||'idle'
  return true
 }})
}

yardCasts(siteById,cast)
deckCasts(siteById,cast)
villageCasts(sites,cast)

export function castPeople(world,q,reach=210,villagesOnly=false){
 const {atlas,w}=world,players=[...world.active?.values()||[]].filter(p=>(p.travel||p.flight)&&!p.soar)
 const out=[]
 for(const c of castsNear(atlas,q,reach,w)){
  if(villagesOnly&&!c.village)continue
  const plan=c.prepare?.(w,atlas,players)
  for(const p of c.roster?.(w,atlas,q,reach,players)??c.people){
   const o=worldPose(c,p,w,atlas,{},players,plan)
   if(!o||hypot(o.x-q.x,o.z-q.z)>reach)continue
   out.push({x:o.x,y:o.y,z:o.z,angle:o.a,key:p.key,name:p.name,seed:p.seed,as:p.as,
    size:p.size,role:p.role,kid:child(p),saved:p.saved,friend:p.friend,walk:p.walk!==false,cast:true,mobile:p.mobile||!!c.site?.settle?.floating||p.id==='ferryman'})
  }
 }
 return out
}
