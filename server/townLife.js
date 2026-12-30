import {schoolHorse,claimed,startReeds,advanceReeds,eveningReeds} from './reeds.js'
import {returnKit} from './kitOut.js'
import {occasion} from './weddings.js'
import {enlist} from './shoreGun.js'
import {store,give,pay,deliver} from './goods.js'
// The days of a town: wood burnt, tools blunted, mornings with something asked
// for, evenings with something to settle, and now and then a wedding.
import {wares} from '../shared/market.js'
import {appetite,bakes,eats,party,invite,burning,fuelOf,edgeOf,hone,tableOf,feelings,goalOf,asks,thanks,gifts,matters,matterById,fill,dayOf} from '../shared/townLife.js'
import {spare} from './homecoming.js'
import {underRoof,DAY,partOf,span,hours,grades,traits,wants,whereIs,reach} from '../shared/holds.js'
import {roleOf,betterment,finer} from '../shared/works.js'
import {distance,plans} from '../shared/rules.js'
import {nearbyGrove} from '../shared/grove.js'
import {places,placeById} from '../shared/gazetteer.js'
import {reserveAt} from '../shared/reserves.js'
import {species} from '../shared/angling.js'
import {nextEcho} from '../shared/echoes.js'
import {roadThreat} from '../shared/marches.js'
import {overnight} from './callers.js'
import {breakfast} from './kids.js'
import {bearOf} from '../shared/callers.js'
const {min,max,floor,round,random}=Math
const any=l=>l[floor(random()*l.length)],first=q=>q.n.split(' ')[0],last=q=>q.n.split(' ')[1],an=n=>'a '+n.toLowerCase()
const crew=world=>[...world.active.values()],everyone=world=>Object.values(world.people)
const told=(world,k)=>everyone(world).reduce((n,p)=>n+k(p),0)
const heardBy=p=>p.echoes?.length||0,landedBy=p=>p.angling?.landed||0

// ---- What is written down --------------------------------------------------
export function log(world,c,text,k=''){
 const {d,h}=c,line=[round(world.w.time),text,k];(d.log??=[]).push(line);if(d.log.length>140)d.log.splice(1,d.log.length-140)
 world.emit({type:'hold',op:'log',id:h.id,line})
}
// Credit the last hammer blow. The plan may have been left by somebody else.
export function built(world,h,b,owner,helper,settler){
 const d=world.w.province.hearths[h.id],who=helper?.name||settler?.n||owner?.name||'The builders'
 const plan=owner&&(settler||helper&&helper!==owner)?' (planned by '+owner.name+')':''
 const text=who+' finished the '+plans[b.kind].name.toLowerCase()+plan+'.'
 log(world,{h,d},text,'built')
 // Only the last few completions go in the morning summary.
 const lines=d.finished??=[];lines.push(text);if(lines.length>4)lines.shift()
}
const slimState=d=>({reeds:d.reeds||null,fare:d.fare||null,hungry:d.hungry||0,cold:d.cold||0,edge:round(d.edge??100),table:d.table||{},keep:d.keep||{},board:d.board||{},asks:d.asks||[],matter:d.matter||null,favours:d.favours||0,gifts:d.gifts||[],feast:d.feast||0,flags:d.flags||0,court:d.court||null,day:d.day||1,invite:d.invite||'',feastDay:d.feastDay||0,stood:Object.fromEntries(Object.entries(d.stood||{}).map(([k,n])=>[k,round(n)]))})
export function tellState(world,c){const s=slimState(c.d),k=JSON.stringify(s);if(k===c.stateKey)return;c.stateKey=k;world.emit({type:'hold',op:'state',id:c.h.id,state:s})}
export const lift=(c,q,n,why,time,days=1)=>{(q.ups=(q.ups||[]).filter(u=>u.till>time&&u.why!==why)).push({n,why,till:round(time+DAY*days)});c.dirty.add(q)}

// What has come in to be eaten since the morning, and what has gone.
export const fareOf=d=>d.fare??={in:0,out:0}
// ---- Every five seconds ----------------------------------------------------
export function needs(world,c,t){
 const {w}=world,{d}=c,now=w.time,n=d.folk.length
 // Bread from an oven goes further.
 d.ate+=5*(n+(d.kids?.length||0)*.5)/appetite(c.h.grade)*(t.count('kitchen')&&d.table?.bread>now-DAY?bakes:1)*eats(now);let hungry=false
 while(d.ate>=1){d.ate--;if(!spare(world,d,'food'))continue;if(d.stock.food>0){pay(store(w,c.h),{food:1});fareOf(d).out++}else hungry=true}
 if(d.stock.food<=0&&n&&!world.alone)hungry=true
 d.hungry=hungry?1:0
 // The fires want feeding whether anybody has been out for wood or not.
 const fuel=n?fuelOf(t.done,d.folk):[];d.burnt=(d.burnt||0)+5*burning(fuel,now)
 while(d.burnt>=1){d.burnt--;if(!spare(world,d,'wood'))continue;if(d.stock.wood>0)pay(store(w,c.h),{wood:1});else if(partOf(now)!=='work')d.cold=1}
 if(d.cold&&d.stock.wood>0&&partOf(now)==='work')d.cold=0
 const comfort=min(26,t.done.reduce((s,b)=>s+(roleOf(b)?.comfort||0),0)),cheer=max(-8,min(8,d.folk.reduce((s,q)=>s+(traits[q.t].mood||0),0))),s={hungry,cold:d.cold,variety:tableOf(d,now).length,comfort,cheer,grade:c.h.grade,kids:d.kids?.length||0}
 for(const q of d.folk){
  const goal=goalOf(feelings(q,s,now)),step=goal>q.m?1:-1
  if(Math.abs(goal-q.m)>=1&&(step>0||!world.alone)){q.m+=step*(Math.abs(goal-q.m)>20?2:1);if(q.m%5===0)c.dirty.add(q)}
 }
 checkAsks(world,c,t,now);tellState(world,c)
}
// One stroke nearer to being something to look at.
export function dress(world,c,b,by){
 if(!b.up)return false
 b.up.count++;if(b.up.count<b.up.total)return true
 delete b.up;b.level=(b.level||0)+1;const name=(b.name||plans[b.kind].name).toLowerCase();if(c){log(world,c,'The '+name+(b.level>1?' is the finest thing for miles. People slow down when they pass it.':' has been done up. There are flowers.'),'up');c.builds='';world.emit({type:'hold',op:'bettered',id:c.h.id,b:b.id,name,level:b.level,x:b.x,z:b.z})}
 return true
}
export const blunt=(c,n)=>{if(!c.alone)c.d.edge=max(0,(c.d.edge??100)-n)}

// ---- Asked for today -------------------------------------------------------
const total={catch:w=>told(w,landedBy),tale:w=>told(w,heardBy)}
function ask(world,c,q,t){
 const {w}=world,{h,d}=c,P=crew(world)[0],stale=new Set([...(d.askedFor||[]),...(d.asks||[]).map(o=>o.k)]),options=[]
 const put=(k,weight,o={})=>{if(!stale.has(k))options.push([weight,{k,...o}])}
 const fish=any(['perch','bass','walleye','pike','whitefish','burbot','large','sunfish']);if(fish!=='pike'||!d.folk.some(q=>q.w==='pike'&&!q.g))put('fish',3,{a:fish,x:an(species[fish].name)})
 put('catch',2,{n:3})
 if(P){
  if(nextEcho({echoes:P.echoes,heard:[]},h,14000))put('tale',4)
  const spots=places.filter(p=>!P.places.includes(p.id)&&!reserveAt(p.x,p.z)&&!/Dokis|Jocko|Beaucage|Commanda|Wigwam/.test(p.name)&&distance(p,h)>600&&distance(p,h)<7500);if(spots.length){const p=any(spots);put('visit',4,{a:p.id,x:p.name})}
  if(P.cards?.length>=20)put('cards',2)
 }
 const ports=world.atlas.ports.filter(p=>distance(p,h)<16000);if(ports.length){const p=any(ports);put('greet',3,{a:p.id,x:p.name})}
 if(d.folk.length>3)put('iron',2,{n:4+floor(random()*5)});put('stone',2,{n:5+floor(random()*7)});put('wood',1.5,{n:6+floor(random()*8)})
 if(h.grade>0&&t.count('lamp')<3+d.folk.length*.6)put('lamp',2,{base:t.count('lamp')});if(d.folk.length>4&&t.count('table')<1+d.folk.length/7)put('table',1.5,{base:t.count('table')})
 const home=q.h&&t.done.find(b=>b.id===q.h);if(home&&q.w!=='tree'){const n=nearbyGrove(world.atlas.source,home.x,home.z,11).find(n=>n.type==='tree'&&n.radius>.1&&!world.w.province.felled[n.id]);if(n)put('fell',3,{a:n.id,x:first(q),at:[round(n.x*10)/10,round(n.z*10)/10]})}
 put('sit',1.5)
 if(!options.length)return
 let r=random()*options.reduce((n,o)=>n+o[0],0),o=options[0][1];for(const [k,v] of options){r-=k;if(r<=0){o=v;break}}
 if(total[o.k])o.base=total[o.k](world)
 const say=fill(any(asks[o.k].text),{f:first(q),x:o.x,n:o.n}),hint=fill(asks[o.k].hint,{f:first(q),x:o.x,n:o.n})
 ;(d.asks??=[]).push({id:++w.serial,q:q.id,day:d.day,gold:asks[o.k].gold+(h.grade>2?2:0),text:say,hint,...o});(d.askedFor??=[]).push(o.k);if(d.askedFor.length>5)d.askedFor.shift()
}
const atFire=(p,h,r=6.5)=>p.travel&&!p.travel.swim&&distance(p.travel,h)<r
function checkAsks(world,c,t,now){
 const {h,d}=c
 for(const o of [...(d.asks||[])]){
  const q=d.folk.find(q=>q.id===o.q);if(!q){d.asks.splice(d.asks.indexOf(o),1);continue}
  const by=ok=>crew(world).find(ok)
  if(o.k==='catch'){o.got=min(o.n,total.catch(world)-o.base);if(o.got>=o.n)fulfil(world,c,o)}
  else if(o.k==='tale'){if(!o.seen&&total.tale(world)>o.base)seen(world,c,o);if(o.seen&&partOf(now)!=='work'&&by(p=>atFire(p,h)))fulfil(world,c,o)}
  else if(o.k==='visit'){if(!o.seen&&by(p=>p.places.includes(o.a)))seen(world,c,o);if(o.seen&&by(p=>atFire(p,h,46)))fulfil(world,c,o)}
  else if(o.k==='greet'){if(!o.seen&&by(p=>p.travel&&p.district===o.a))seen(world,c,o);if(o.seen&&by(p=>atFire(p,h,46)))fulfil(world,c,o)}
  else if(o.k==='lamp'||o.k==='table'){if(t.count(o.k)>o.base)fulfil(world,c,o)}
  else if(o.k==='fell'){if(world.w.province.felled[o.a])fulfil(world,c,o)}
  else if(o.k==='sit'&&partOf(now)==='evening'&&by(p=>atFire(p,h)))fulfil(world,c,o)
 }
}
function seen(world,c,o){o.seen=1;tellState(world,c);world.emit({type:'hold',op:'halfway',id:c.h.id,ask:o})}
function fulfil(world,c,o,by){
 const {w}=world,{h,d}=c,q=d.folk.find(q=>q.id===o.q);d.asks.splice(d.asks.indexOf(o),1);if(!q)return
 give(store(w,c.h),{gold:o.gold});d.favours=(d.favours||0)+1
 for(const f of d.folk)lift(c,f,f===q?16:3,f===q?'You did what they asked':'Things get done here',w.time)
 log(world,c,first(q)+' asked, and it was done. '+done[o.k](o),'ask')
 world.emit({type:'hold',op:'asked',id:h.id,name:q.n,q:q.id,text:any(thanks),gold:o.gold,left:d.asks.length})
 const gift=gifts.find(g=>d.favours>=g.n&&!(d.gifts||[]).includes(g.id));if(gift){(d.gifts??=[]).push(gift.id);log(world,c,gift.text,'gift');world.emit({type:'hold',op:'gift',id:h.id,gift:gift.id,name:h.name})}
 tellState(world,c)
}
const done={fish:o=>'There was '+o.x+' on the table.',catch:()=>'There was fish.',tale:()=>'There was a new story at the fire, and all of it was true.',visit:o=>'Now we know what '+o.x+' looks like.',greet:o=>'They send their regards from '+o.x+'.',iron:()=>'Nothing squeaks.',stone:()=>'There is a step.',wood:()=>'Nobody has fallen through anything.',lamp:()=>'There is one more light.',table:()=>'Everybody sat down at once.',fell:()=>'The tree came down the right way.',cards:()=>'We can play Three Waters after all.',sit:()=>'You sat down.'}
// Something happened out on the lake that somebody at home was hoping for.
export function townEvent(world,p,k,a,open){
 for(const h of world.w.province?.holds||[]){const c=open(world,h);if(!c)continue;const o=c.d.asks?.find(o=>o.k===k&&(o.a===undefined||o.a===a));if(o){fulfil(world,c,o,p);return true}}
}

// ---- Morning and evening ---------------------------------------------------
export function turnOf(world,c,part,was){
 if(part==='morning'||part==='work'&&was!=='morning')morning(world,c)
 if(part==='evening'&&!world.alone)evening(world,c)
}
function apply(world,c,o,A,B,x){
 const {w}=world,{d}=c,now=w.time
 for(const [k,n] of Object.entries(o.stock||{}))if(n<0)pay(store(w,c.h),{[k]:min(-n,d.stock[k])});else deliver(w,c.h,{[k]:n})
 if(o.edge)d.edge=max(0,min(100,(d.edge??100)+o.edge))
 if(o.a&&A)lift(c,A,o.a,o.a>0?'The way it was settled':'The way it was settled',now);if(o.b&&B)lift(c,B,o.b,'The way it was settled',now)
 if(o.all)for(const q of d.folk)if(q!==A&&q!==B||!(q===A?o.a:o.b))lift(c,q,o.all,o.all>0?'A good evening':'A bad night',now)
 if(o.pact&&d.bear)d.bear.pact=o.pact
 if(o.paint){c.h.paint=o.paint;world.emit({type:'hold',op:'named',id:c.h.id,name:c.h.name,paint:o.paint})}
}
function morning(world,c){
 const {w}=world,{h,d}=c,now=w.time,t=c.census(),news=[]
 if(d.dawn&&now-d.dawn<DAY*.5)return
 const day=d.day;d.day=dayOf(h,now)
 // What was asked for can wait until there is somebody to ask.
 if(world.alone)for(const o of d.asks||[])o.day+=d.day-(day||d.day)
 const was=d.stood||{},diff={};for(const k of Object.keys(d.stock)){const n=floor(d.stock[k]-(was[k]??d.stock[k]));if(n)diff[k]=n}d.stood={...d.stock}
 if(d.fare)d.fare={in:0,out:0,was:[floor(d.fare.in),d.fare.out]}
 // What came of last night.
 if(d.later&&!world.alone){
  const {m,n,a,b,x,i}=d.later,o=matterById.get(m),answer=o?.answers[n],A=d.folk.find(q=>q.id===a),B=d.folk.find(q=>q.id===b);delete d.later
  if(answer?.leaves&&A&&A.m<answer.leaves.under&&d.folk.length>2){
   if(A.haul)deliver(w,h,A.haul)
   returnKit(world,c,A);c.dirty.delete(A)
   d.folk.splice(d.folk.indexOf(A),1);c.minds.delete(A);for(const q of d.folk)if(q.wed===A.id)delete q.wed;const text=first(A)+' took the work in '+x+'. The bed has been made, very neatly.';news.push(text);log(world,c,text,'left');world.emit({type:'hold',op:'left',id:h.id,q:A.id,name:A.n,text})
  }else if(answer?.later?.[i]&&A&&B){const l=answer.later[i],text=fill(l.text,{A:first(A),B:first(B),x});apply(world,c,l,A,B);news.push(text);log(world,c,text,'later')}
 }
 const visit=!world.alone&&overnight(world,c);if(visit){news.push(visit);log(world,c,visit,'later')}
 // Nobody is made to stay.
 const low=!world.alone&&d.folk.length>2&&d.folk.filter(q=>q.m<24&&now-(q.c||0)>DAY*.8).sort((a,b)=>a.m-b.m)[0]
 if(low){
  if(low.haul)deliver(w,h,low.haul)
  returnKit(world,c,low);c.dirty.delete(low)
  d.folk.splice(d.folk.indexOf(low),1);c.minds.delete(low);for(const q of d.folk)if(q.wed===low.id)delete q.wed;const text=low.n+' went with the morning boat. '+any(['The note says it was not the soup. It was a little bit the soup.','Nobody blames them. Somebody ought to have asked.']);news.push(text);log(world,c,text,'left');world.emit({type:'hold',op:'left',id:h.id,q:low.id,name:low.n,text})}
 news.push(...breakfast(world,c))
 d.asks=(d.asks||[]).filter(o=>d.day-o.day<(o.seen?4:3)&&d.folk.some(q=>q.id===o.q))
 const n=d.folk.length,most=n<2?0:n<5?1:n<9?2:3,free=d.folk.filter(q=>!d.asks.some(o=>o.q===q.id)).sort(()=>random()-.5)
 while(d.asks.length<most&&free.length)ask(world,c,free.pop(),t)
 if(d.finished){news.push(...d.finished);delete d.finished}
 d.dawn=now;tellState(world,c);if(n)world.emit({type:'hold',op:'dawn',id:h.id,name:h.name,day:d.day,diff,news,folk:n,asks:d.asks.length,cold:d.cold||0,hungry:d.hungry||0})
}
function evening(world,c){
 const {w}=world,{h,d}=c,now=w.time,t=c.census(),n=d.folk.length
 const expired=d.matter&&now-d.matter.at>DAY*1.6
 if(expired){
  // The skiff can be found again if everybody was away that week.
  if(d.matter.id==='wreck')d.had=d.had?.filter(id=>id!=='wreck')
  log(world,c,matterById.get(d.matter.id).title+': it has settled itself. Nobody is quite happy with how.','matter');d.matter=null}
 const crossing=eveningReeds(d)
 if(crossing){
  log(world,c,crossing,'reeds')
  world.emit({type:'hold',op:'reeds',id:h.id,title:'The little boat',text:crossing})
 }
 // A wedding comes before any argument.
 if(d.court){
  const A=d.folk.find(q=>q.id===d.court.a),B=d.folk.find(q=>q.id===d.court.b);if(!A||!B||A.wed||B.wed)d.court=null
  else if(now-d.court.at>DAY*.5&&d.stock.food>=4){wed(world,c,A,B);tellState(world,c);return}
 }else if(n>4&&now-(d.wedAt??h.born)>DAY*1.4&&random()<.5){
  const keen=d.folk.filter(q=>!q.wed&&q.m>=66&&now-(q.c||0)>DAY*.55),pairs=keen.flatMap((a,i)=>keen.slice(i+1).filter(b=>last(a)!==last(b)).map(b=>[(a.h===b.h?2:0)+(a.j&&a.j===b.j?2:0)+random()*3,a,b])).sort((a,b)=>b[0]-a[0])[0]
  if(pairs){const [,a,b]=pairs;d.court={a:a.id,b:b.id,at:now};const text=first(a)+' and '+first(b)+' '+occasion(w,d,'court',a,b);log(world,c,text,'court');world.emit({type:'hold',op:'court',id:h.id,text})}
 }
 if(!expired&&!d.matter&&!d.later&&n>2&&d.bear?.n>1&&!d.bear.pact){const two=[...d.folk].sort(()=>random()-.5);d.matter={id:'bear',a:two[0].id,b:two[1].id,x:bearOf(h),at:round(now)};d.matterAt=now;world.emit({type:'hold',op:'matter',id:h.id,name:h.name,matter:d.matter,title:matterById.get('bear').title})}
 if(!expired&&!d.matter&&!d.later&&n>3&&now-(d.matterAt??-DAY)>DAY*.9){
  const s={food:d.stock.food},had=d.had||[],wreck=n>=10&&!had.includes('wreck')&&!claimed(world,h,true)&&c.row()
  const fit=matters.filter(m=>!m.only&&m.id!=='wreck'&&!(m.once?had:had.slice(-10)).includes(m.id)&&(!m.needs||t.count(m.needs))&&(!m.when||m.when(s)))
  const m=wreck?matterById.get('wreck'):fit.length&&random()<.8&&any(fit)
  if(m){
   const two=[...d.folk].sort(()=>random()-.5),port=any(world.atlas.ports.filter(p=>distance(p,h)<24000))
   if(m.id==='offer'){const i=two.findIndex(q=>!q.wed);if(i>0)two.unshift(...two.splice(i,1))}
   d.matter={id:m.id,a:two[0].id,b:two[1].id,x:port?.name||'the city',at:round(now)};d.matterAt=now;(d.had??=[]).push(m.id);world.emit({type:'hold',op:'matter',id:h.id,name:h.name,matter:d.matter,title:m.title})
  }
 }
 tellState(world,c)
}
function wed(world,c,A,B){
 const {w}=world,{h,d}=c,now=w.time;A.wed=B.id;B.wed=A.id;d.court=null;d.wedAt=now;d.feast=round(now+(hours.bed-span(now)))
 // One door from now on. Whoever shared with them changes places.
 if(A.h&&B.h&&A.h!==B.h){const r=d.folk.find(q=>q.h===A.h&&q!==A);if(r){r.h=B.h;c.dirty.add(r)}B.h=A.h}
 pay(store(w,c.h),{food:4});for(const q of d.folk)lift(c,q,q===A||q===B?18:12,'The wedding',now,1.5)
 const news=occasion(w,d,'wed',A,B),text=A.n+' and '+B.n+' were married at the fire.'+(news?' '+news:'');log(world,c,text,'wed')
 world.emit({type:'hold',op:'wed',id:h.id,name:h.name,a:A.n,b:B.n,text})
}

// ---- What a player asks for ------------------------------------------------
export function lifeAction(world,p,a,c){
 const {w}=world,{h,d}=c,fail=t=>{world.msg(t,'',p.id);return true}
 if(a.op==='give'){
  const o=d.asks?.find(o=>o.id===a.ask),k=o&&asks[o.k].take;if(!k)return true
  if(d.stock[k]<o.n)return fail('There is not enough in the store for that')
  pay(store(w,h),{[k]:o.n});fulfil(world,c,o,p);return true
 }
 if(a.op==='keep'){if(typeof a.k!=='string'||!Object.hasOwn(wares,a.k)||!Number.isFinite(a.n))return true;(d.keep??={})[a.k]=max(0,min(5000,round(a.n)));tellState(world,c);return true}
 if(a.op==='hone'){
  if((d.edge??100)>90)return fail('They could not be keener')
  if(d.stock.ore<hone.ore||d.stock.wood<hone.wood)return fail('That takes '+hone.ore+' iron and '+hone.wood+' timber')
  pay(store(w,h),{ore:hone.ore,wood:hone.wood});d.edge=min(100,(d.edge??100)+hone.gain);world.msg('Every edge in '+h.name+' has been seen to','build');tellState(world,c);return true
 }
 if(a.op==='staff'){
  const b=c.near().find(b=>b.id===a.to&&b.done&&roleOf(b)?.jobs);if(!b)return true
  const has=d.folk.filter(q=>q.j===b.id),job=roleOf(b).job
  if(a.n<0){const q=has.at(-1);if(q){q.j=0;q.own=1;c.dirty.add(q)}return true}
  if(has.length>=roleOf(b).jobs)return true
  const fit={fisher:'angler',grower:'green',woodcutter:'strong',mason:'strong',cook:'cheery',trader:'curious'}[job],crowd=j=>j?d.folk.filter(q=>q.j===j).length:9
  const q=d.folk.filter(q=>q.j!==b.id).sort((a,b)=>(b.j?0:20)+crowd(b.j)+(b.t===fit?3:0)-(a.j?0:20)-crowd(a.j)-(a.t===fit?3:0))[0]
  if(q&&enlist(world,p,c,q,b)){q.j=b.id;q.own=0;c.dirty.add(q);world.emit({type:'hold',op:'given',id:h.id,q:q.id,only:p.id,job})}
  return true
 }
 if(a.op==='hire-pony'||a.op==='return-pony'){
  if(schoolHorse(world,c,p,a.op))tellState(world,c)
  return true
 }
 if(a.op==='reeds'){
  const page=advanceReeds(world,c,p,a)
  if(!page)return true
  if(d.reeds.end!=null)for(const q of d.folk)lift(c,q,8,page.title,w.time,2)
  log(world,c,page.text,'reeds');tellState(world,c)
  world.emit({type:'hold',op:'reeds',id:h.id,by:p.id,...page})
  return true
 }
 if(a.op==='settle'){
  const m=d.matter&&matterById.get(d.matter.id),n=a.n|0,o=m?.answers[n];if(!o)return true
  const A=d.folk.find(q=>q.id===d.matter.a),B=d.folk.find(q=>q.id===d.matter.b);if(!A||!B){d.matter=null;tellState(world,c);return true}
  for(const [k,v] of Object.entries(o.stock||{}))if(v<0&&d.stock[k]< -v)return fail('There is not enough in the store for that')
  const got=o.either?any(o.either):o,words={A:first(A),B:first(B),x:d.matter.x},text=fill(got.say||o.say,words)
  apply(world,c,got,A,B);if(got!==o)apply(world,c,o,A,B)
  const afloat=m.id==='wreck'&&n!==2&&startReeds(world,c,n)
  if(!afloat&&(o.later||o.leaves))d.later={m:m.id,n,a:A.id,b:B.id,x:d.matter.x,i:o.later?floor(random()*o.later.length):0}
  d.matter=null;log(world,c,m.title+'. “'+fill(o.text,words)+'.” '+text,'matter');world.emit({type:'hold',op:'settled',id:h.id,title:m.title,text,by:p.name,...(afloat?{afloat:true}:{})});tellState(world,c);return true
 }
 // New shutters, a dry step and something in a pot by the door.
 if(a.op==='improve'){
  const b=world.w.province.builds.find(b=>b.id===a.b&&distance(b,h)<reach+8),o=b&&!b.up&&betterment(b);if(!o)return true
  if(h.grade<o.grade)return fail('When '+h.name+' is a '+grades[o.grade].name.toLowerCase())
  const short=Object.keys(o.cost).filter(k=>d.stock[k]<o.cost[k]);if(short.length)return fail('Not enough '+short.map(k=>({wood:'timber',stone:'stone',ore:'iron',gold:'crowns'})[k]).join(' or ')+' in store')
  pay(store(w,h),o.cost)
  b.up={count:0,total:o.strokes};tellState(world,c);return true
 }
 // A night to remember, for no reason at all.
 if(a.op==='feast'){
  if(d.folk.length<3)return fail('It takes at least three to dance')
  if(d.feastDay===d.day)return fail('One a day is plenty')
  if(d.stock.food<party.food||d.stock.gold<party.gold)return fail('That takes '+party.food+' rations and '+party.gold+' crowns')
  pay(store(w,h),{food:party.food,gold:party.gold});d.feastDay=d.day;const s=span(w.time);d.feast=round(w.time-s+hours.bed+(s>hours.bed-60?DAY:0));for(const q of d.folk)lift(c,q,10,'The feast',w.time,1.2)
  const text=p.name+' called for a feast. '+any(['There was singing. Then there was more singing.','Every pan in the place was used, two of them as drums.','By midnight nobody could remember what it was for.']);log(world,c,text,'feast');world.emit({type:'hold',op:'feast',id:h.id,name:h.name,by:p.name,tonight:s<hours.bed-60});tellState(world,c);return true
 }
 // Word is sent round the harbours that somebody is wanted.
 if(a.op==='invite'){
  if(!Object.hasOwn(traits,a.t))return true
  if(d.invite)return fail('Word has gone out already')
  if(d.stock.gold<invite)return fail('That takes '+invite+' crowns')
  pay(store(w,h),{gold:invite});d.invite=a.t;tellState(world,c);world.msg('Word has gone out. The next boat will have the right person in it.','build');return true
 }
 if(a.op==='up'){delete p.resting;if(world.rest)wake(world,true);return true}
 if(a.op==='rest')return rest(world,p,c,fail)
 return false
}

// ---- Turning in ------------------------------------------------------------
// Time only runs away when everybody who is about has gone to bed.
export function rest(world,p,c,fail){
 const {w}=world,{h}=c,q=p.travel,part=partOf(w.time)
 if(!q||q.swim||p.hp<=0)return true
 if(part==='work')return fail('It is the middle of the day')
 if(!atFire(p,h,8)&&!c.near().some(b=>underRoof(b,q,2)))return fail('Find a bed, or lie down by the fire')
 if(roadThreat(w,q))return fail('Not with steel drawn on you')
 p.resting=h.id;const up=crew(world).filter(o=>!o.resting&&!world.still?.has(o.id))
 if(up.length){world.msg(p.name+' has turned in. The night will pass when '+up.map(o=>o.name).join(' and ')+' does the same.','');return true}
 const left=hours.rise+14-span(w.time);world.rest={till:w.time+(left<0?left+DAY:left),hold:h.id};world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:h.id});return true
}
export function wake(world,early){
 if(!world.rest)return
 world.rest=null;for(const o of crew(world)){delete o.resting;if(!early){o.hp=min(100,o.hp+60);o.stamina=100}}
 world.emit({type:'rest',on:false,early:!!early})
}
// How many steps of the clock to take at once. Sixty makes a night a dozen seconds.
export function hurry(world){
 const {rest:r,w}=world;if(!r)return 1
 if(w.time>=r.till||!world.active.size||crew(world).some(o=>!o.resting&&!world.still?.has(o.id)||o.hp<=0)){wake(world,w.time<r.till);return 1}
 const left=(r.till-w.time)*10,gone=(w.time-(r.from??=w.time))*10
 return max(1,floor(min(60,8+gone*.14,4+left*.05)))
}
