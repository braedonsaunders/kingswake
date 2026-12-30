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
import {streetTime,stopped} from './rounds.js'
import {siteById} from './sites.js'
import {fairWatch,fairLife} from './fairLife.js'
import {child,absent,reactionAt} from './citizens.js'
import {stand,stepAside} from './populationMoves.js'
export * from './populationMoves.js'
const {cos,sin,hypot,floor,PI,atan2}=Math
const grid=new Map(),cell=192,index=(i,j)=>i+j*4096
export const casts=[]
const keys=new Set()
export function cast({id,x,z,r=30,yaw=0,y=0,people,pose=stand,site}){
 const c={id,x,z,r,yaw,y,site,people,pose,c:cos(yaw),s:sin(yaw)}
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
export function castsNear(atlas,{x,z},reach=150){
 const out=[]
 for(let i=floor((x-reach)/cell);i<=floor((x+reach)/cell);i++)for(let j=floor((z-reach)/cell);j<=floor((z+reach)/cell);j++){
  const list=grid.get(index(i,j))
  if(list)for(const c of list)if(!out.includes(c)&&hypot(x-c.x,z-c.z)<=c.r+reach)out.push(c)
 }
 return out
}
// The same final placement on either side of the wire. Never modify a plan.
export function worldPose(c,p,w,atlas,o={},players){
 if(absent(w,p.key))return false
 o.y=undefined;o.rise=0;o.prop=null;o.clip='idle';o.run=w.time;o.key=p.key
 const law=w.province?.justice,hold=stopped(law,p.key,w.time)
 if(c.pose(p,streetTime(law,p.key,w.time),o)===false)return false
 const {x,z}=o
 o.x=c.x+c.c*x+c.s*z;o.z=c.z-c.s*x+c.c*z;o.a+=c.yaw+PI
 const f=reactionAt(w,p.key)
 if(hold&&!f){o.a=hold.a;o.clip='chat';o.run=w.time}
 if(f){
  const u=f.returning||0
  const dx=o.x-f.ox-f.x,dz=o.z-f.oz-f.z
  o.x=f.ox+f.x+dx*u;o.z=f.oz+f.z+dz*u
  o.a=u?atan2(-dx,-dz):f.a;o.clip=u?'walk':f.clip;o.run=u?hypot(dx,dz)*u:f.run;o.prop=null
 }else if(players&&p.yield!==false&&o.clip!=='sit'){
  for(const q of players)stepAside(o,q.travel||q,p.seed,1.3)
 }
 if(o.y===undefined){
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
