import {folkNear} from './crowd.js'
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
 register({name:'Town',near(q,r,visit){
  const t=g.townAt?.()
  if(!g.towns?.near||g.view?.renderer?.late?.people||g.opening?.active)return
  for(const b of g.towns.near(q.x,q.z,r)){
   const w=b.who
   if(!w||w.populationKey!=null||w.who?.populationKey!=null||b.still||w.down||w.fear>.3||w.q?.kind==='champ')continue
   const p=person(w),a=w.q
   p.at=b;p.place=t?.port?.id;p.kind=a?.as||w.as;p.seed=w.voice??p.seed
   p.doing=a?.clip||w.act;p.scene=a?.scene
   p.role=a?.kind==='walk'?a.job:a?.kind==='angler'?'angler':w.kind==='guard'?'guard':''
   p.busy=p.role==='porter'&&/crate|shoulder|barrow|pail/.test(w.who?.clip)
   const n=t?.npc?.[w.index]
   if(n){
    if(g.first?.seeingOff(n)||absent(g.w,townKey(p.place,w.index))||!w.ready?.())continue
    p.realm=n.role;p.title=n.title;p.role=n.role;p.name=n.name
   }else if(w.role==='host'||w.role==='rival')continue
   visit(p)
  }
 }})
 register({name:'Inn',near(q,r,visit){
  const b=g.keeper?.bar()
  if(!b||hypot(b.x-q.x,b.z-q.z)>r)return
  const p=person(b.l)
  p.at=b;p.place=b.t.port.id;p.role='innkeeper';p.inn=b
  visit(p)
 }})
 register({name:'Story',near(q,r,visit){
  const story=g.quests?.ready(),f=story&&g.questFolk?.of(story)
  if(!f||absent(g.w,'quest.'+f.key))return
  const p=person(f.actor||f)
  p.at=f.at;p.quest=story;p.name=f.name;p.thing=f.thing;p.place=f.port
  visit(p)
 }})
 register({name:'Hold',near(q,r,visit){
  if(!g.holds)return
  for(const [id,l] of g.holds.live)for(const f of l.folk.values()){
   if(f.who.populationKey!=null||!f.seen||f.who.flat||f.q.st||abs(f.x-q.x)>r||abs(f.z-q.z)>r)continue
   const p=person(f),o=f.q
   if(p.hold!==id){
    p.id=workerKey(id,o.id);p.hold=id;p.index=o.id;p.kind=o.k;p.name=o.n;p.seed=o.s;p.voice=holdVoice(o)
   }
   p.role=o.kid?'child':o.militia?'militia':'settler';p.doing=o.a;p.resident=o
   visit(p)
  }
 }})
 // The population driver owns position, availability and movement during
 // a conversation. Resolve from its live map, even for a named story page.
 function population(key){
  const e=g.population?.live.get(key),w=e?.hand
  if(!w?.shown||w.flat||w.down)return
  const o=e.person,t=w.talk,raw=o.person
  let p=actors.get(e)
  if(!p){
   p={id:key,population:e,at:e,index:o.id,turn(to,opts){
    if(!opts.passing)g.population.hold(key,to)
    this.who.greet(opts)
   }}
   actors.set(e,p)
  }
  p.who=w;p.friend=o.friend;p.kind=t?.kind||o.as||w.kind;p.name=o.name||raw?.name||t?.name
  if(child(o)&&!['lad','lass','cub'].includes(p.kind))p.kind='lad'
  p.seed=o.seed??t?.seed??0;p.voice=o.voice||t?.voice;p.place=t?.place||e.cast.site?.id||e.cast.id
  p.role=t?.activity||o.role||raw?.role||p.kind;p.group=t?.group;p.doing=e.clip;p.prop=w.prop
  p.busy=!!w.prop||!['idle','walk','chat','hear','gaze'].includes(e.clip)
  return p
 }
 // The driver's nearby handles are the spatial index. Older casts still
 // supplied by the renderer drop out as soon as they have a population key.
 register({name:'Population',near(q,r,visit){
  const crowd=g.towns?.throng
  for(const w of crowd?.closePeople||crowd?.people||[]){
   if(!w.shown||w.flat||w.down||w.talk?.ship!=null||w.far===1e9||abs(w.x-q.x)>r||abs(w.z-q.z)>r)continue
   if(w.populationKey!=null){
    const p=population(w.populationKey)
    if(p&&p.who===w)visit(p)
    continue
   }
   if(w.resident||w.street)continue
   const p=person(w),o=w.talk
   if(o?.place&&p.place!==o.place)p.id=o.place+'/'+(o.id??o.seed)
   p.prop=w.prop;p.kind=o?.kind||w.kind;p.role=o?.activity||w.kind;p.doing=w.clip;p.place=o?.place
   p.name=o?.name;p.voice=o?.voice;p.seed=o?.seed??p.seed;p.group=o?.group
   p.busy=!!w.prop||!['idle','walk','chat','hear','gaze'].includes(w.clip)
   visit(p)
  }
  for(const w of folkNear(q.x,q.z,r)){
   if(w.populationKey!=null||g.population?.live.has(w.key))continue
   const p=person(w)
   if(p.quest)continue
   p.at=w.at();p.kind=w.o.as;p.name=w.o.name;p.role=w.o.role||w.o.as
   p.place??=w.key.split('.')[0];p.doing=w.job||w.o.pose;p.busy=!!w.o.tool
   visit(p)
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
  for(const w of crew.folk){
   const a=w.group.position
   if(!w.group.visible||!reachable(a))continue
   const p=person(w)
   shipHand(p,s.id,w.index);p.at=a;p.kind=w.kind;p.doing=w.last?.job;p.role='crew';p.busy=!w.last?.walk
   p.voice=crewCast[w.index%crewCast.length]
   visit(p)
  }
  if(!crew.division)return
  for(const w of throng.closePeople||throng.people)if(w.shown&&w.talk?.ship===s.id&&reachable(w.talk)){
   const p=person(w)
   shipHand(p,s.id,6+w.talk.seed);p.at=w.talk;p.kind=w.kind;p.role='crew';p.doing=w.talk.activity;p.seed=w.talk.seed
   p.voice=crewCast[p.seed%crewCast.length];p.busy=true
   visit(p)
  }
 }})
 return population
}
