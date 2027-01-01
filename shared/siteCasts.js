// The people of the landmarks and the roadside houses, as casts like anybody
// else: one list, one place for each of them at any second, one key.
import {sitePeople} from './sitePeople.js'
import {siteFolkAt,ringAt,hasRound} from './siteRounds.js'
import {toWorld} from './sites.js'
import {isNight} from './talk.js'
import {placeSize,household} from './residents.js'
import {hourOf} from './settle/kit.js'

const {atan2,hypot,abs,cos,sin}=Math

// Somebody as their landmark keeps them. Their own rig draws them, so the
// throng leaves these alone.
function keepers(site,w,atlas){
 const G=(x,z)=>{const q=toWorld(site,x,z);return atlas.height(q.x,q.z)-site.y},time=w.time,out=[],night=+isNight(time)
 for(const t of sitePeople(site.id,G,{time})){
  if(t.ghost||t.when&&!t.when(null,night))continue
  const rounds=!t.fixed&&hasRound(site,t.id)
  const at=rounds?siteFolkAt(site,t,w,G):t.ring?ringAt(t,time,G):t
  out.push({id:t.id,key:site.id+'.'+t.id,people:t.people||site.people,name:t.name,as:t.as,size:t.size,kid:t.kid,role:t.role,walk:!!(t.walk||rounds),rig:true,yield:false,
   seed:out.length+1,saved:t.saved??!/^(?:c\d+|f\d+|soak|step|sit|afloat|eater|guest|drinker|sleeper|dancer)/.test(t.id),
   at:{x:at.x,y:at.y||0,z:at.z,a:at.a||0,clip:at.pose||'idle',run:time}})
 }
 return out
}

// A day round one house: at a job on this side or that, in front of the door
// for meals, indoors at night. They go from one to the next round the outside
// of the house, so nobody walks through a wall.
function yardDay(site){
 const h=site.house||{x:0,z:0,w:5,d:5}
 const inside=(x,z,pad)=>(site.solids||[]).some(o=>{
  if(o.r)return hypot(x-o.x,z-o.z)<o.r+pad
  const c=cos(o.a||0),n=sin(o.a||0),u=c*(x-o.x)-n*(z-o.z),v=n*(x-o.x)+c*(z-o.z)
  return abs(u)<o.w/2+pad&&abs(v)<o.d/2+pad
 })
 // The closest ring round the house that the least stands in.
 const rings=[1.4,2,2.7,3.5].map(m=>{
  const w=h.w+m*2,d=h.d+m*2,x=h.x-w/2,z=h.z+d/2,long=2*(w+d)
  const at=s=>{
   s=(s%long+long)%long
   return s<w?[x+s,z,1,0]:s<w+d?[x+w,z-(s-w),0,-1]:s<2*w+d?[x+w-(s-w-d),z-d,-1,0]:[x,z-d+(s-2*w-d),0,1]
  }
  const free=[]
  for(let s=0;s<long;s+=1.3){const [u,v]=at(s);if(!inside(u,v,.45)&&(site.folk||[]).every(o=>hypot(u-o.x,v-o.z)>1.2))free.push(s)}
  return {at,long,free,door:w/2,blocked:1-free.length/(long/1.3)}
 })
 const ring=rings.reduce((a,b)=>b.blocked<a.blocked-.02?b:a)
 const jobs=[['chop','axe'],['hoe','hoe'],['peg'],['tend'],['mend'],['sweep','broom']]
 const plans=new Map()
 function plan(p){
  const spot=k=>ring.free.length?ring.free[(p.seed*7+k*11)%ring.free.length]:ring.door
  const work=k=>p.kid?[spot(k),k%2?'skip':'toss']:[spot(k),...jobs[(p.seed+k)%jobs.length]]
  const front=ring.door+(p.seed%2?1.6:-1.6)
  return [[6,...work(0)],[10,...work(1)],[12,front,'sit'],[13.5,...work(2)],[18,front+.9,'sit'],[21,ring.door,null]]
 }
 return (p,t,o)=>{
  let day=plans.get(p.id)
  if(!day)plans.set(p.id,day=plan(p))
  // Each sets off a little after the hour.
  const hour=hourOf(t-p.seed%40)
  let k=day.length-1
  for(let i=0;i<day.length;i++)if(day[i][0]<=hour)k=i
  const [from,to,clip,prop]=day[k],last=day[(k+day.length-1)%day.length][1]
  let way=((to-last)%ring.long+ring.long)%ring.long
  if(way>ring.long/2)way-=ring.long
  const gone=(hour-from+24)%24*100*1.2
  if(gone<abs(way)){
   const f=way<0?-1:1,[x,z,dx,dz]=ring.at(last+f*gone)
   o.x=x;o.z=z;o.a=atan2(dx*f,dz*f);o.clip=p.kid?'run':'walk';o.run=t*1.2;o.prop=null
   return true
  }
  if(!clip)return false
  const [x,z]=ring.at(to)
  o.x=x;o.z=z;o.a=atan2(h.x-x,h.z-z)+(clip==='sit'?Math.PI:0);o.clip=clip;o.prop=prop||null;o.run=t+p.seed%9
  return true
 }
}

export function siteCasts(sites,cast){
 for(const site of sites){
  if(site.settle)continue
  const family=placeSize(site)==='homestead'?household(site):[]
  let day
  cast({id:site.id,x:site.x,z:site.z,r:(site.r||30)+40,yaw:site.yaw,y:site.y,site,people:family,rig:true,
   roster:(w,atlas)=>[...keepers(site,w,atlas),...family],
   pose(p,t,o){
    if(p.at){Object.assign(o,p.at);return true}
    return (day??=yardDay(site))(p,t,o)
   }})
 }
}
