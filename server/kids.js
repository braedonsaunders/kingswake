import {store,give} from './goods.js'
// What children do all day, which is not what they were told to do.
import {whereIs,lengthOf,partOf,span,hours,DAY} from '../shared/holds.js'
import {kidNames,roomForKids,comings,fostered,words,tag,finds} from '../shared/kids.js'
import {doorway} from '../shared/foundation.js'
import {distance,seeded} from '../shared/rules.js'
import {stepOf} from '../shared/rooms.js'
import {log,lift} from './townLife.js'
const {min,max,hypot,sin,cos,floor,round,atan2,PI,random}=Math
const r1=n=>round(n*10)/10,any=l=>l[floor(random()*l.length)],first=q=>q.n.split(' ')[0]
export function child(world,c,A,at,B){
 const {w}=world,{d}=c,kids=d.kids??=[],taken=new Set([...d.folk,...kids].map(first)),kinds=['lad','lass','cub','lass'].filter(k=>kidNames[k].some(n=>!taken.has(n)));if(!kinds.length)return null
 const k=any(kinds),q={id:++w.serial+c.h.id*31,kid:1,n:any(kidNames[k].filter(n=>!taken.has(n)))+' '+A.n.split(' ')[1],k,s:floor(random()*1e6),of:B?[A.id,B.id]:[A.id],x:r1(at.x),z:r1(at.z),at:w.time,a:'idle',c:round(w.time)}
 kids.push(q);c.dirty.add(q);c.start(q);return q
}
// Remember the story, even after the names and pronouns change.
export function arrival(d,key,set){
 const recent=(d.arrivals??={})[key]??=[]
 const i=any(set.map((_,i)=>i).filter(i=>!recent.includes(i)))
 recent.push(i)
 if(recent.length>=set.length)recent.shift()
 return set[i]
}
const line=(d,q,A,B)=>words(B?arrival(d,'pair',fostered):arrival(d,'child',comings),q.k,{A:first(A),B:B&&first(B),n:first(q)})
// Somebody new often turns out to have somebody small behind them.
export function along(world,c,A,at){
 const {d,h}=c,n=(d.kids||[]).length,room=roomForKids(d.folk.length,h.grade);if(n>=room||n&&random()>.4)return null
 const q=child(world,c,A,at);return q&&(log(world,c,line(d,q,A),'came'),q)
}
// At breakfast: who has turned up, and who has gone with their people.
export function breakfast(world,c){
 const {w}=world,{d,h}=c,news=[];d.kids??=[]
 for(const q of [...d.kids])if(!q.of.some(id=>d.folk.some(o=>o.id===id))){d.kids.splice(d.kids.indexOf(q),1);c.minds.delete(q);world.emit({type:'hold',op:'left',id:h.id,q:q.id,kid:1})}
 if(d.kids.length>=roomForKids(d.folk.length,h.grade)||random()>.55)return news
 const pair=d.folk.filter(q=>q.wed&&w.time-(d.wedAt||0)>DAY*.8&&!d.kids.some(k=>k.of.includes(q.id)))[0],B=pair&&d.folk.find(q=>q.id===pair.wed),free=d.folk.filter(q=>q.h&&!d.kids.some(k=>k.of.includes(q.id)))
 const A=B?pair:any(free);if(!A)return news
 const home=c.near().find(b=>b.id===A.h&&b.done),at=home?door(home,1.6):h,q=child(world,c,A,at,B);if(!q)return news
 const text=line(d,q,A,B);log(world,c,text,'came');news.push(text);return news
}
const door=(b,gap)=>b.kind==='room'?stepOf(b)||b:doorway(b,gap)
export function* play(world,c,q){
 const {w}=world,{h,d}=c,now=()=>w.time,run=(to,o={})=>c.go(q,to,{as:'run',v:3.3,...o})
 const spot=(r0,r1_,at=h)=>{for(let i=0;i<14;i++){const a=random()*2*PI,r=r0+random()*(r1_-r0),p={x:at.x+r*sin(a),z:at.z+r*cos(a)};if(world.atlas.height(p.x,p.z)>.25&&c.feet.open(p.x,p.z)&&distance(p,h)<62)return p}return null}
 const round_=()=>[...world.active.values()].filter(p=>p.travel&&!p.travel.swim&&!p.flight&&p.hp>0).map(p=>({p,q:p.travel,r:distance(p.travel,whereIs(q,now()))})).sort((a,b)=>a.r-b.r)[0]
 yield now()+random()*2
 for(;;){
  if(q.tag){yield* chased(world,c,q,spot);continue}
  const part=partOf(now()),parent=d.folk.find(o=>q.of.includes(o.id));delete q.in
  if(part==='night'){
   const bed=parent?.h&&c.near().find(b=>b.id===parent.h&&b.done)
   if(bed&&(yield* c.go(q,door(bed,.75),{short:.6}))){c.set(q,{a:'sleep',in:bed.id});let left=hours.rise-span(now());if(left<0)left+=DAY;yield now()+min(left,900)+random()*40;delete q.in}
   else yield* c.act(q,'sit',25,h)
   continue
  }
  const t=random(),other=(d.kids||[]).filter(k=>k!==q&&k.a!=='sleep'&&distance(whereIs(k,now()),q)<50)
  if(part==='evening'){
   const i=d.kids.indexOf(q),a=1.9+i*.9+random()*.4,s={x:h.x+2.9*sin(a),z:h.z+2.9*cos(a)}
   if(t<.55){yield* c.go(q,s);yield* c.act(q,any(['dance','clap','warm','dance']),10+random()*9,h)}
   else if(t<.8){for(let k=0;k<4;k++){const b=a+k*1.5,R=6.4;if(!(yield* run({x:h.x+R*sin(b),z:h.z+R*cos(b)},{short:1})))break}}
   else{yield* c.go(q,s);yield* c.act(q,'gaze',9,h)}
   continue
  }
  // Somebody interesting has come home.
  const near=round_()
  if(near&&near.r<24&&t<.3){
   if(random()<.6)world.emit({type:'hold',op:'pipe',id:h.id,q:q.id,k:'greet'})
   for(let k=0;k<7;k++){const o=round_();if(!o||o.r>34||q.tag)break;if(o.r>3){const v=o.r>7?4.2:2.4;if(!(yield* c.go(q,o.q,{as:'run',v,short:2.1})))break}else yield* c.act(q,'gaze',1.3,o.q)}
   continue
  }
  if(other.length&&t<.62){
   const o=any(other);if(random()<.5)world.emit({type:'hold',op:'pipe',id:h.id,q:q.id,k:'tag'})
   for(let k=0;k<4&&!q.tag;k++){if(!(yield* run(whereIs(o,now()),{short:1.1})))break}
   const s=spot(5,16);if(s)yield* run(s)
  }else if(t<.74&&d.folk.length){
   // Asking somebody who is busy what they are doing.
   const o=any(d.folk.filter(f=>f.a!=='sleep'&&f.a!=='aboard'))
   if(o&&(yield* run(whereIs(o,now()),{v:2.9,short:1.7})))yield* c.act(q,any(['gaze','idle','gaze']),7+random()*5,whereIs(o,now()))
  }else if(t<.86){const s=c.bank(h,(q.id+1)%4);if(s&&(yield* c.go(q,s))){yield* c.act(q,'lift',2.4,s.a);yield* c.act(q,any(['wave','gaze']),6,s.a)}}
  else{for(let k=0;k<3&&!q.tag;k++){const s=spot(5,20);if(s)yield* run(s)}yield* c.act(q,any(['idle','dance','gaze']),5)}
 }
}
function* chased(world,c,q,spot){
 const {w}=world,{h,d}=c,{by}=q.tag,p=world.active.get(by),end=won=>{
  delete q.tag;world.emit({type:'hold',op:'tag',id:h.id,q:q.id,by,ev:won?'caught':'away',gift:won&&gift(world,c,q)})
 }
 yield* c.act(q,'wave',tag.start,p?.travel||h)
 const from=w.time
 while(q.tag){
  const o=p?.travel,at=whereIs(q,w.time),r=o?hypot(o.x-at.x,o.z-at.z):99
  if(!o||o.swim||r>75||w.time>from+tag.secs){end(false);break}
  // Anywhere, so long as it is not that way.
  let best=null,most=-1e9
  for(let i=0;i<7;i++){const s=spot(5,15,at);if(!s)continue;const away=hypot(s.x-o.x,s.z-o.z),turn=((s.x-at.x)*(o.x-at.x)+(s.z-at.z)*(o.z-at.z))/max(1,r)/max(1,distance(s,at)),n=away*.5-turn*12;if(n>most){most=n;best=s}}
  const way=best&&c.feet.way(at,best);if(!way){yield* wait(world,q,by,.4);continue}
  const v=tag.pace(w.time-from);c.set(q,{a:'run',p:way,v,x:way.at(-2),z:way.at(-1)})
  const until=w.time+min(lengthOf(way)/v,r<5?.8:1.6)
  while(w.time<until){const a=whereIs(q,w.time),o=p.travel;if(!o)break;if(hypot(o.x-a.x,o.z-a.z)<tag.hand){q.x=r1(a.x);q.z=r1(a.z);end(true);break}yield w.time+.1}
  const a=whereIs(q,w.time);q.x=r1(a.x);q.z=r1(a.z);if(!q.tag)break
 }
 yield* c.act(q,'idle',2.6,p?.travel||h)
}
function* wait(world,q,by,s){yield world.w.time+s}
function gift(world,c,q){
 const {w}=world,{d}=c;for(const f of d.folk)if(q.of.includes(f.id))lift(c,f,7,'Somebody played with '+first(q),w.time)
 if(q.gave===d.day)return '';q.gave=d.day;give(store(w,c.h),{gold:1});return any(finds)
}
export function tagAction(world,p,a,c){
 const q=c.d.kids?.find(q=>q.id===a.id),at=p.travel;if(!q||!at||q.tag||q.a==='sleep'||distance(whereIs(q,world.w.time),at)>5)return
 const o=whereIs(q,world.w.time);q.x=r1(o.x);q.z=r1(o.z);q.tag={by:p.id};c.minds.get(q)?.run.return?.();c.minds.set(q,{run:play(world,c,q),e:world.w.time});c.minds.get(q).run.next()
 world.emit({type:'hold',op:'tag',id:c.h.id,q:q.id,by:p.id,ev:'go'})
}
