import {folkNear} from './crowd.js'
import {walled} from './sightline.js'
import {called} from '../shared/strangers.js'
import {crewCast} from '../shared/crewCalls.js'

const {abs,hypot,sin,cos}=Math

// Towns keep a list for their own business. A market, a passing train and
// the people on the next quay can share the same crowd without being in it.
export function closest(q){
 const x=sin(q.yaw),z=-cos(q.yaw)
 let best=null,score=Infinity
 return {
  offer(who,p,talk){
   const u=p.x-q.x,v=p.z-q.z
   if(abs(u)>2.6||abs(v)>2.6||abs(p.y-q.y)>1.26)return
   const d=hypot(u,v),aim=d<.36?1:(x*u+z*v)/d
   if(d>2.6||aim<(d<1.6?.55:.8))return
   const cost=d+(1-aim)*6
   if(cost<score){score=cost;best={who,x:p.x,y:p.y,z:p.z,d,talk}}
  },
  get best(){return best}
 }
}
const child=new Set(['lad','lass','cub'])
const musician=new Set(['fiddle','accordion','lute'])
function identity(b){
 const t=b.talk||{},w=b.who,kind=t.kind||w.o?.as||w.kind,activity=t.activity||w.job||w.clip
 const seed=t.seed??w.face??w.person?.id??0
 const title=activity==='police'?'A constable':musician.has(activity)?'The musician':called({as:kind,child:child.has(kind),job:activity})
 return {...t,kind,activity,seed,name:t.name||title}
}

export function makePassingTalk(g,note){
 const met=new WeakMap()
 function offer(b,q){
  if(!b)return null
  const person=identity(b),w=b.who
  return {text:'Greet  ·  '+person.name,focus:true,go(){
   const old=met.get(w),n=old&&g.clock-old.time<90?old.n+1:0
   met.set(w,{n,time:g.clock})
   const text=n>1?'I’m still the same one.':n?'Did you forget something?':person.place==='deux'?'Bonjour, ça va?':person.ship?'Aye, Captain.':'Good day to you.'
   const secs=2.8,at={x:b.x,y:b.y+1.45,z:b.z}
   if(w.greet)w.greet({secs,off:b.d})
   else if(w.hail)w.hail(secs,g.clock,{off:b.d})
   else if(person.ship)w.hello={secs,x:q.x,z:q.z}
   if(!g.sound?.words?.(text,{at,by:person.name,rank:3,secs,voice:person.voice}))note(text)
   return true
  }}
 }
 function street(q){
  if(!q||q.swim||q.lift||g.p.flight||g.p.soar)return
  const near=closest(q)
  for(const w of g.towns?.throng?.people||[]){
   if(!w.shown||w.flat||w.down||w.far===1e9||abs(w.x-q.x)>2.6||abs(w.z-q.z)>2.6)continue
   near.offer(w,w,w.talk)
  }
  for(const p of g.towns?.near?.(q.x,q.z,2.6)||[]){
   const w=p.who
   if(w?.hail&&!w.down&&!w.q)near.offer(w,p,{kind:w.as,place:p.port,seed:w.index,activity:w.act})
  }
  for(const w of folkNear(q.x,q.z,2.6))near.offer(w,w.at(),{name:w.o.name,place:w.key.split('.')[0]})
  const b=near.best
  if(b&&!walled(g.townAt?.(),q,b))return offer(b,q)
 }
 function aboard(q){
  const s=g.p.ship,crew=g.towns?.throng?.crew
  if(!q||!crew||crew.id!==s.id)return
  const near=closest(q)
  for(const w of crew.folk)if(w.group.visible)near.offer(w,w.group.position,{ship:true,kind:w.kind,activity:w.last?.job,seed:w.index,voice:crewCast[w.index%crewCast.length],name:'A deckhand'})
  for(const w of g.towns.throng.people)if(w.shown&&w.talk?.ship===s.id)near.offer(w,w.talk,w.talk)
  const b=near.best
  if(!b)return
  const x=b.x,z=b.z
  b.x=s.x+x*cos(s.yaw)-z*sin(s.yaw)
  b.z=s.z+z*cos(s.yaw)+x*sin(s.yaw)
  return offer(b,q)
 }
 return {street,aboard}
}
