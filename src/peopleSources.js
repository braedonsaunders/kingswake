import {crewPeople} from '../shared/watchPeople.js'
import {dweller} from './crowd.js'
import {absent,child,townKey,workerKey} from '../shared/citizens.js'
import {holdVoice} from '../shared/holdTalk.js'
import {crewCast} from '../shared/crewCalls.js'
import {inCabin,cabinOf} from '../shared/cabins.js'

const {abs,hypot}=Math
// The entry belongs to the actor, even when its clothes or its pose change.
// No speaking decision is made here. Positions are in the listener's frame.
export function peopleSources(g,register,registry){
 const actors=new WeakMap()
 function person(w){
  let p=actors.get(w)
  if(!p){
   p={who:w,id:w.key||w,at:w,seed:w.index??w.face??w.person?.id??0,turn(to,o){
    if(w.hail)w.hail(o.secs,g.clock,o)
    else if(this.hold!=null)w.who.greet(o)
    else if(w.greet){
     if(!o.passing&&w.talk?.place&&!this.busy)w.pause?.(to)
     w.greet(o)
    }
    else if(this.deck!=null)w.hello={secs:o.secs,x:to.x,z:to.z}
   }}
   actors.set(w,p)
  }
  return p
 }
 function town(q,r,visit){
  const t=g.townAt?.()
  if(!g.towns?.near||g.view?.renderer?.late?.people||g.opening?.active)return
  for(const b of g.towns.near(q.x,q.z,r)){
   const w=b.who
   if(!w||w.who?.populationKey!=null&&!w.q||b.still||w.down||w.fear>.3||w.q?.kind==='champ')continue
   const p=person(w),a=w.q
   p.people=a?.look?.people||w.profile?.people
   p.sex=w.profile?.sex;p.age=w.profile?.age
   p.at=g.population?.live.get(w.key)||b;p.place=t?.port?.id;p.kind=a?.as||w.as;p.seed=w.voice??p.seed
   p.doing=a?.clip||w.act;p.scene=a?.scene
   p.role=a?.kind==='walk'?a.job:a?.kind==='angler'?'angler':w.kind==='guard'||p.kind==='guard'?'guard':''
   p.busy=p.role==='porter'&&/crate|shoulder|barrow|pail/.test(w.who?.clip)
   const n=t?.npc?.[w.index]
   if(n){
    if(absent(g.w,townKey(p.place,w.index))||!w.ready?.())continue
    p.contact=n.role;p.title=n.title;p.role=n.role;p.name=n.name
   }else if(w.role==='host'||w.role==='rival')continue
   visit(p)
  }
 }
 function inn(q,r,visit){
  const b=g.keeper?.bar()
  if(!b||hypot(b.x-q.x,b.z-q.z)>r)return
  const p=person(b.l)
  p.at=b;p.place=b.t.port.id;p.role='innkeeper';p.inn=b
  visit(p)
 }
 function hold(q,r,visit){
  if(!g.holds)return
  for(const [id,l] of g.holds.live)for(const f of l.folk.values()){
   if(!f.seen||f.who.flat||f.q.st||abs(f.x-q.x)>r||abs(f.z-q.z)>r)continue
   const p=person(f),o=f.q
   if(p.hold!==id){
    p.id=workerKey(id,o.id);p.hold=id;p.index=o.id;p.kind=o.k;p.name=o.n;p.seed=o.s;p.voice=holdVoice(o)
   }
   p.at=g.population?.live.get(p.id)||f
   p.role=o.kid?'child':o.militia?'militia':'settler';p.doing=o.a;p.resident=o
   visit(p)
  }
 }
 // The population driver owns position, availability and movement during
 // a conversation. Resolve from its live map, even for a named story page.
 function population(key){
  const e=g.population?.live.get(key)
  if(!e)return
  if(e.group){
   if(!e.group.visible||!e.group.parent)return
   const w=dweller(key)||e,p=person(w)
   if(p.quest)return
   p.id=key;p.at=e
   describe(p,e.person,w.job||e.clip)
   p.place=e.cast.id;p.busy=!!e.person.tool
   return p
  }
  const w=e.hand
  if(!w?.shown||w.flat||w.down||w.far===1e9)return
  let p=actors.get(e)
  // A moving station can take a different passenger at the next stop.
  if(!p||p.id!==key){
   p={id:key,population:e,at:e,turn(to,opts){
    if(!opts.passing){
     // A street shift advances even while the answer plays. Remember
     // the turns so the speaker can rejoin the route on foot.
     if(this.who.talk?.place&&!e.person.mobile)this.who.pause?.(to)
     g.population.hold(key,to)
    }
    this.who.greet(opts)
   }}
   actors.set(e,p)
  }
  p.who=w;p.at=w.pauseAt?w:e;p.friend=e.person.friend;p.index=e.person.id
  return describe(p,e.person,e.clip)
 }
 function describe(p,o,clip){
  const w=p.who,t=w.talk||o.talk,raw=o.person,c=p.population?.cast
  p.people=o.people||raw?.people||raw?.race||o.look?.people
  p.sex=raw?.sex||o.sex;p.age=raw?.age??o.age;p.generated=raw?.generated??o.generated;p.craft=raw?.craft;p.kid=o.kid
  p.kind=t?.kind||o.as||w.kind;p.name=o.name||raw?.name||t?.name
  if(child(o)&&!['lad','lass','cub'].includes(p.kind))p.kind='lad'
  p.seed=t?.seed??o.seed??w.voice??p.seed??0;p.voice=typeof o.voice==='string'?o.voice:t?.voice;p.place=t?.place||c?.site?.id||c?.id
  p.role=t?.activity||o.role||raw?.role||p.kind;p.group=t?.group;p.doing=clip;p.prop=w.prop
  p.busy=!!w.prop||!['idle','walk','chat','hear','gaze'].includes(clip)
  return p
 }
 // The live map includes the riders, landmark rigs and moving stations.
 // Town duties and residents above add their own business to the same keys.
 register({name:'Population',near(q,r,visit){
  town(q,r,visit);inn(q,r,visit);hold(q,r,visit)
  if(g.population)for(const e of g.population.live.values()){
   const at=e.hand?.pauseAt?e.hand:e
   if(abs(at.x-q.x)>r||abs(at.z-q.z)>r||e.hand?.talk?.ship!=null)continue
   const key=e.hand?.populationKey??e.key
   if(typeof key!=='string'||key.startsWith('town.')||key.startsWith('worker.')||key.startsWith('street.'))continue
   const p=population(key)
   if(p&&p.at===at)visit(p)
  }
  const crowd=g.towns?.throng
  for(const w of crowd?.closePeople||crowd?.people||[]){
   if(w.populationKey!=null||w.resident||w.street||!w.shown||w.flat||w.down||w.talk?.ship!=null||w.far===1e9||abs(w.x-q.x)>r||abs(w.z-q.z)>r)continue
   visit(describe(person(w),w.talk||w,w.clip))
  }
 }})
 function shipHand(p,id,index){
  if(p.ship===id&&p.index===index)return
  p.ship=p.deck=id;p.index=index;p.id='ship/'+id+'/'+index
 }
 register({name:'Ship',aboard:true,near(q,r,visit){
  const s=g.p.ship,throng=g.towns?.throng,crew=registry.crew
  if(!crew||crew.id!==s.id)return
  const c=cabinOf(s.hull),inside=inCabin(c,q)
  function reachable(a){
   if(abs(q.x-a.x)>r||abs(q.z-a.z)>r)return false
   if(inside===inCabin(c,a))return true
   if(!s.cabinOpen||q.y>=c.sill+.16||a.y>=c.sill+.16)return false
   // Test where the line crosses the bulkhead, including the short sill.
   const t=a.z===q.z?0:Math.min(1,Math.max(0,(c.z-q.z)/(a.z-q.z)))
   return abs(q.x+(a.x-q.x)*t-c.x)<c.w
  }
  for(const w of crew.folk||[]){
   const a=w.group.position
   if(!w.group.visible||!reachable(a))continue
   const p=person(w)
   shipHand(p,s.id,w.index);p.at=a;p.kind=w.kind;p.doing=w.last?.job;p.role='crew';p.busy=!w.last?.walk
   p.name=s.signed?.[w.index];p.people=w.people||crewPeople(s)
   p.voice=crewCast[w.index%crewCast.length]
   visit(p)
  }
  if(!crew.division||!throng)return
  for(const w of throng.closePeople||throng.people)if(w.shown&&w.talk?.ship===s.id&&reachable(w.talk)&&(w.drawn===true||w.prepared?.())){
   const p=person(w)
   shipHand(p,s.id,w.talk.index??6+w.talk.seed);p.at=w.talk;p.kind=w.kind;p.role='crew';p.doing=w.talk.activity;p.seed=w.talk.seed
   p.officer=w.talk.officer;p.name=p.officer?.name||s.signed?.[p.index]
   p.people=p.officer?.people||w.talk.people||crewPeople(s)
   p.voice=crewCast[p.seed%crewCast.length];p.busy=true
   visit(p)
  }
 }})
 return population
}
