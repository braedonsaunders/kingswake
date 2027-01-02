import {practiceReady} from './fencing.js'
import {maxHealth} from '../shared/growth.js'
import {berthStory,handStories} from '../shared/handStories.js'
import {firstFire,fireVisit,rookReach} from '../shared/firstFire.js'
import {crowns} from '../shared/purse.js'
import {reading} from '../shared/rook.js'
import {topics,streetVoices} from './shoreTalk.js'
import {workTalk} from '../shared/workTalk.js'
import {armedTool} from '../shared/arms.js'
import {hourOf} from '../shared/attend.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {talkReach} from '../shared/citizens.js'
import {castMember} from '../shared/cast.js'
import {street,keeperOf} from '../shared/keepers.js'
import {orders} from '../shared/navy.js'
import {shipLocal} from '../shared/cabins.js'
import {DAY,traits} from '../shared/holds.js'
import {helloOf} from '../shared/townLife.js'
import {work,times,news,holdVoice} from '../shared/holdTalk.js'
import {streetCalls} from '../shared/justice.js'
import {yearLine,greet,speaks,warmSpeech} from '../shared/strangers.js'
import {introduction,reply,noticed,remark} from '../shared/peopleTalk.js'
import {mannerOf} from './greetings.js'
import {lotScreened} from '../shared/lotRules.js'
import {behind,walled,screened} from '../shared/sightline.js'
import {peopleSources} from './peopleSources.js'
import {listeners} from './peopleListeners.js'

const {sin,cos,hypot,abs,max}=Math

function facingStep(g,q,aim,place,person){
 return aim>.965&&(q.pitch??0)>-.5&&g.jobs?.markOf?.(place,person)==='step'
}

// A fallen guard can land at the feet of the person we just freed.
export function speakerBeforeLoot(g,q,danger){
 if(danger||q.deck||q.row||q.swim||q.aboard)return
 const spot=g.sites.at()
 if(spot?.mark.talk&&facingStep(g,q,Math.cos(spot.turn),spot.site.id,spot.mark.id)&&!screened(q,spot.at,g.w.province.sites))return spot
 const contact=g.people.offer(q)
 if(contact?.first)return contact
}

// One question for a street, a room or the deck moving under both feet.
// Sources own their actors. Only the chosen actor needs a prompt.
export function makePeople(g,{send,note}={}){
 const sources=new Set(),met=new Map(),heard=new Map()
 const remember=(text,now)=>{heard.delete(text);heard.set(text,now)}
 const register=s=>{sources.add(s);return ()=>sources.delete(s)}
 const actions=new Set()
 const action=a=>{actions.add(a);return ()=>actions.delete(a)}
 const options=p=>[...actions].filter(a=>a.when(p))
 let eye,deck,town,range,dx,dz,best,score,aim,dist,choice,seller,trip,off,asked=0,last=-9,wet=-99
 function each(q,r,visit,ship){
  for(const s of sources){
   if(!!s.aboard!==(ship!=null))continue
   if(s.at&&hypot(q.x-s.at.x,q.z-s.at.z)>12+(s.radius||0))continue
   s.near(q,r,visit)
  }
 }
 const audience=listeners(g,each),streetVoice=streetVoices(g,each,say,blocked,remember,recent)
 function blocked(t,q,p,d){
  if(p.deck!=null)return false
  if(g.shore&&lotScreened(g.shore,q,p.at))return true
  if(!t)return screened(q,p.at,g.w?.province?.sites)
  return t.local&&walled(t,q,p.at)||d>1.2&&p.who?.q&&p.hold==null&&!p.who.guest&&!p.scene&&behind(t,q,p.at,3,.8)
 }
 const atFirstFire=p=>p.population?.person?.visit===fireVisit&&!!firstFire(g.p)?.guest
 function consider(p){
  const a=p.at
  if(!a||p.deck!==deck||abs(a.y-eye.y)>1.3)return
  const u=a.x-eye.x,v=a.z-eye.z,d=hypot(u,v)
  if(!(d<=range)&&!(d<=rookReach&&atFirstFire(p)))return
  const dot=d<.04?1:(dx*u+dz*v)/d
  // Allow for a market counter or an inn table when looking straight
  // at the speaker. Keep the nearer range for passing greetings.
  const visitor=atFirstFire(p),contact=p.contact||visitor
  if(d>2.6&&(dot<.96||!(p.role==='vendor'||p.inn||contact&&d<=(visitor?rookReach:talkReach))))return
  if(dot<(d<1.6?.55:.77))return
  const value=(1-dot)*12+d-(contact||p.inn||p.hold!=null?2.2:p.scene&&food(p)?1.6:0)
  if(value>=score||blocked(town,eye,p,d))return
  warmSpeech(p.people)
  best=p;score=value;aim=dot;dist=d
 }
 function near(q=g.walker,ship){
  if(!q||q.swim||q.lift||g.p.flight||g.p.soar)return
  eye=q;deck=ship;town=ship==null?g.townAt?.():null;range=ship!=null?2.6:town?talkReach:3.68
  dx=sin(q.yaw);dz=-cos(q.yaw);best=null;score=Infinity
  each(q,ship==null&&firstFire(g.p)?.guest?rookReach:range,consider,ship)
  return best
 }
 function food(p){
  if(!p.scene||g.p.hp>=maxHealth(g.p)&&g.p.food>94)return
  for(const k in street)if(street[k].scene===p.scene&&street[k].clip===p.doing)return k
 }
 // A story already begun comes before the day's business.
 function business(p){
  const v=p.population?.person?.visit
  if(v)return {text:'Talk to '+p.name,priority:1.25,open:()=>{
   const talk={name:p.name,title:'Traveller',exact:true,nodes:{first:{text:reading(v),choices:[],end:true}}}
   return g.converse({id:'road'},{id:'rook',talk},'first')
  }}
  if(p.contact){
   const role=p.contact,who={...p.at,...castMember(p.place,role),role,speaker:p.who}
   const text=who.name+'  ·  '+who.title
   return {who,text,talkKey:p.id,priority:1.05,open:()=>{
    const c=g.w.province.casualties?.[p.id]
    if(c?.returned&&c.by===g.p.id)note('“I remember that blow. Keep your hands to yourself this time.”')
    return api.contact(p.place,role)
   }}
  }
  if(p.role==='guard'&&practiceReady(g)&&!g.p.practice)return {text:'Greet  ·  '+introduction(p).name+'  ·  Practice',open:()=>{
   const c=introduction(p),tutor=typeof p.id==='string'?{stand:p.id,name:c.name}:{}
   g.converse({id:p.place},{id:p.id,face:p.who,talk:{name:c.name,nodes:{first:{
    text:'Watch the shoulder. When it drops, meet the blade. We can try it here. Nobody gets hurt.',
    choices:[{say:'Show me how to parry.',train:true},{say:'Another time.'}]
   }}},pick(choice){if(choice.train)g.practice(tutor);else g.resume();return true}},'first')
  }}
  if(p.hold!=null)return {text:p.name.split(' ')[0]+'  ·  '+g.holds.titleOf(p.resident),priority:1.2,open:()=>g.town.resident(p)}
  if(p.inn){
   const k=keeperOf(p.place)
   return {text:k.name+'  ·  Innkeeper',priority:1.25,open:()=>g.keeper.open({...k,bar:p.inn})}
  }
  if(p.scene&&p.doing==='lute')return {text:'Drop '+crowns(1)+' in the bowl',priority:.1,open:()=>send('inn',{op:'tip'})}
  const k=food(p)
  if(k)return {text:'Buy '+street[k].name+'  ·  '+crowns(street[k].n),priority:.1,open:()=>{seller=p;send('inn',{op:'bite',k})}}
 }
 function offer(q,ship){
  const p=near(q,ship)
  if(!p)return
  const a=p.at,job=business(p)
  if(!choice||choice.person!==p||job||choice.open||choice.doing!==p.doing){
   const intro=introduction(p)
   const entry={person:p,doing:p.doing,priority:.1,focus:true,text:'Greet  ·  '+intro.name,...job,go:()=>use(p,entry.point,job)}
   choice=entry
  }
  choice.point=q;choice.at=a;choice.aim=aim;choice.d=dist
  // Nell stands beyond the inn fire. Looking at the marked speaker
  // should beat cooking, while looking down still lets us use the fire.
  choice.first=!!p.contact&&facingStep(g,q,aim,p.place,p.contact)||
   atFirstFire(p)&&aim>.965&&(q.pitch??0)>-.5
  if(choice.first)choice.priority=4.1
  return choice
 }
 function deeds(t){
  const {p,w}=g,list=[],s=p.ship,hold=w.province?.holds?.find(h=>h.owner===p.id)||w.province?.holds?.[0],fish=(w.fishery?.hall||[]).find(f=>f.who===p.id)
  if(s?.victories>1)list.push('victor');if(hold?.owner===p.id)list.push('founder');if(fish?.g>1500)list.push('fisher');if(p.beat?.length>1)list.push('player');if(p.marbles?.length>1)list.push('marbles')
  if(p.echoes?.length>2)list.push('stones');if(Object.keys(p.jobs?.done||{}).length)list.push('kind');if(p.gold>400)list.push('rich');else if(p.gold<2)list.push('poor')
  if(p.food<30)list.push('hungry');if(s&&!s.active&&s.hp>0&&s.port===t?.port?.id)list.push('ship');if(g.dogs?.heel?.())list.push('dog')
  return list
 }
 function context(p,times,news){
  const time=g.w?.time||0,hour=hourOf(time),s=g.p.ship,q=p.deck!=null?s:p.at
  const sky=weatherAt(time,q.x,q.z)
  return {...introduction(p),...speaks(p.people)&&topics(g,p,streetVoice.news()),times,time,hour,news,luck:Math.random(),ship:s,atSea:trip?time-trip.start:0,
   company:p.deck!=null&&g.players?.some(o=>o.id!==g.p.id&&o.ship?.id===p.deck),
   year:p.place&&g.w?yearLine(p.place,g.w):-1,deeds:g.w?deeds(g.townAt?.()):[],wet:g.clock-wet<40,steel:armedTool(g.p.tool),wanted:g.p.justice?.level>0,
   sky:sky.storm>.35?'storm':sky.rain>.3?'rain':fogAt(time,q.x,q.z).inside>.5?'fog':'',part:hour>1430||hour<-120?'night':hour<140?'dawn':hour>1190?'dusk':'day'}
 }
 function use(p,q,job,news){
  streetVoice.stop()
  const now=g.clock,stop=typeof p.id==='string'&&g.w?.province?.justice?.stops?.[p.id]
  if(stop&&stop.until>g.w.time&&stop.by!==g.p.id){note('Already speaking to somebody.');return true}
  if(job){
   last=now
   if(!p.contact)p.turn?.(q,{secs:2,gesture:'nod'})
   return job.open()
  }
  for(const [id,value] of met)if(now-value.at>=600||value.at>now)met.delete(id)
  const prior=met.get(p.id),times=prior&&now-prior.at<90?prior.times+1:0
  const c=context(p,times,news),line=reply(p,c,recent())
  if(news&&line.heap!==news)return false
  last=now;remember(line.text,now);met.set(p.id,{at:now,times})
  if(typeof p.id==='string'&&p.who?.key)send('justice',{op:'greet',key:p.id})
  const secs=max(2.8,1.4+line.text.length/13)
  p.turn?.(q,{secs,off:hypot(p.at.x-q.x,p.at.z-q.z),manner:mannerOf(c),smile:c.steel||c.wanted?0:.6,gesture:p.busy?'nod':undefined})
  if(p.population&&g.converse&&options(p).length){
   const {cast,person}=p.population
   const mark={id:person.id,talk:{name:c.name,voice:c.voice,nodes:{first:{text:line.text,choices:[]}}}}
   g.converse({id:cast.id,name:cast.site?.name||cast.name||''},mark,'first')
   return true
  }
  const story=p.deck!=null&&!p.officer&&berthStory(g.p.ship,p.index)
  if(p.deck!=null&&g.converse&&(g.mode==='nav'||p.officer||story||options(p).length))return atSea(p,c,line,story)
  say(p,line.text,c,news?2:3,secs,line.line)
  return true
 }
 let serial=0
 function say(p,text,c=introduction(p),rank=3,secs=3,line,group='hello'){
  const a=p.at,at={x:a.x,y:a.y+1.45,z:a.z}
  if(p.deck!=null){
   const s=g.p.ship
   at.x=s.x+a.x*cos(s.yaw)-a.z*sin(s.yaw)
   at.z=s.z+a.z*cos(s.yaw)+a.x*sin(s.yaw)
  }
  const call=++serial,atTime=g.clock
  const caption=()=>{
   if(call!==serial||rank===1&&(g.talking||g.sound?.talking||g.clock-atTime>3))return
   if(g.sound?.written)g.sound.written(text,{by:c.name,rank,secs,group})
   else note?.(text)
  }
  if(g.sound?.say)return g.sound.say(line||text,{caption:line?text:undefined,voice:c.voice,at,rank,wait:2.5,group,by:c.name,place:c.town,kind:c.as}).then(ok=>{if(!ok)caption()})
  if(!g.sound?.words?.(text,{at,by:c.name,rank,secs,voice:c.voice}))caption()
 }
 function atSea(p,c,{text,line,tail},story){
  const s=g.p.ship
  if(tail)remember(tail,g.clock)
  const choices=Object.entries(orders).filter(([k])=>s.order!==k).map(([order,say])=>({order,say}))
  const answers=options(p).map(action=>({say:action.label,action}))
  if(story)answers.unshift({say:'About “'+handStories[story].title+'”',action:{open:()=>g.fleet.yarn(story)}})
  if(g.mode==='nav')answers.push({say:'Crew orders',to:'orders'})
  const mark={id:'hand'+p.seed,talk:{name:c.name,voice:c.voice,nodes:{
   first:{text,line,tail,choices:answers},
   orders:{text:'Crew stations',choices}
  }},pick(choice){
   if(choice.action){choice.action.open(p);return true}
   if(!choice.order)return false
   g.resume()
   if(s.id===g.p.ship.id)send('navy',{op:'order',rev:g.p.ship.rev,order:choice.order})
   return true
  }}
  if(p.officer){
   const q=workTalk(g,p.officer.people,c.voice,null,'crew')
   answers.push(...q.choices)
   Object.assign(mark.talk.nodes,q.nodes)
  }
  const show=()=>g.converse({id:'crew',name:s.name},mark,'first')
  if(g.mode==='nav')g.aside(()=>{g.navPaused=true;show()})
  else show()
  return true
 }
 function served(k){
  const p=seller;if(!p)return
  const o=street[k],text=o.said[Math.floor(Math.random()*o.said.length)]
  g.bite={k,at:g.clock,for:k==='stew'?5.2:3.9}
  say(p,text,introduction(p),2,3)
 }
 function recent(){
  for(const [key,at] of heard)if(g.clock-at>=600||at>g.clock)heard.delete(key)
  return new Set(heard.keys())
 }
 function home(p,h,q,job,part,grown){
  const now=g.clock,prior=met.get(p.id),seen=recent()
  met.set(p.id,{at:now,times:(prior?.times||0)+1})
  if(!q.met&&!prior){
   const spoken=traits[q.t].line
   remember(spoken,now)
   return {text:helloOf(q)+' '+spoken,spoken}
  }
  const group=times[part]||work[job]||work.helper
  const start=(q.s+Math.floor(g.w.time/60))%group.length
  const text=[h.stock.food<1&&news.hungry,q.m<34&&news.leaving,!q.h&&news.bedless,g.weather?.rain>.25&&news.rain,h.grade>0&&grown>now-500&&news.grown,
   g.hearths[h.id].folk.some(o=>o!==q&&o.c>g.w.time-150)&&g.hearths[h.id].folk.length>3&&news.fresh,...group.slice(start),...group.slice(0,start),...work.helper].find(t=>t&&!seen.has(t))||group[start]
  remember(text,now)
  return {text}
 }
 // Whoever has just come says so, and after that it is good day once a day.
 const welcomed=new Map();let greeted=-9
 function welcome(f,q,h,time){
  const p=g.walker,d=hypot(f.x-p.x,f.z-p.z);if(d>7.5||d<.8||g.clock-greeted<4.5||g.mode!=='play'||g.sound?.talking||abs(f.y-(p.y||0))>2)return
  const key=h.id+':'+q.id,day=Math.floor(time/DAY),was=welcomed.get(key);if(was===day)return
  const fresh=was===undefined&&time-(q.c??-1e9)<1200;if(!fresh&&((p.x-f.x)*sin(f.a)+(p.z-f.z)*cos(f.a)>0&&d>3))return
  welcomed.set(key,day);greeted=g.clock;const at={x:f.x,y:f.y+1.5,z:f.z},voice=holdVoice(q)
  f.who.greet({secs:3.2,manner:f.women?'lady':'plain',smile:.9,gesture:fresh?'wave':undefined})
  if(fresh)g.sound?.bark(voice,'hello',{id:q.id,at,r:34,rank:2,wait:2,rest:.5})
  else{const line=greet({voice,town:'home',part:'day'},Math.random(),recent());remember(line.text,g.clock);g.sound?.words?.(line.text,{voice,at,rank:2,by:q.n.split(' ')[0]})}
 }
 const mix={next:0,cry:0,his:0,hers:0,said:{}}
 // Only those close enough to hear contribute to the mix. A cry may
 // answer another across the street, but leave room for the next words.
 function alarm(port,f,time,x,y,z,woman,person){
  const age=time-f?.at
  const people=person?.q?.look?.people||person?.profile?.people
  function call(key){
   g.sound?.bark?.('folk',key,{person,people,at:{x,y:y+1.42,z},by:'Townsfolk',rank:2,r:18,rest:4})
  }
  if(f?.errand&&time>=f.errand.at&&time<f.errand.at+1&&mix.next<=time){
   if(speaks(people))call('uneasy')
   else g.sound?.words?.(streetCalls.whispersMen[3],{voice:'folk-1',by:'Townsfolk',at:{x,y:y+1.4,z},rank:2})
   mix.next=time+5
  }
  if(age>=0&&age<1.6&&time>=mix.cry&&time>=(woman?mix.hers:mix.his)){
   mix.cry=time+.52
   if(woman)mix.hers=time+4
   else mix.his=time+4
   g.sound?.emit?.(woman?'scream-her':'scream-him',{at:{x,y:y+1.4,z},v:.91})
  }
  if(time<mix.next)return
  const back=time-f?.until
  const event=age>=.4&&age<5?woman?'women':'men':
   back>-14&&back<2?woman?'whispersWomen':'whispersMen':
   !f&&g.p?.justice?.towns?.[port]?.murder>time?'memory':null
  if(!event)return
  const words=streetCalls[event],i=(mix.said[event]??Math.floor(Math.random()*words.length))%words.length
  mix.said[event]=i+1;mix.next=time+(event==='memory'?46:4.3)
  if(speaks(people))return call(event==='memory'?'memory':event.startsWith('whispers')?'uneasy':'alarm')
  const base=event==='memory'?i%2*3:woman?3:0
  g.sound?.words?.(words[i],{voice:'folk-'+(base+1+i%3),by:'Townsfolk',at:{x,y:y+1.42,z},rank:2})
 }
 const said=new Set(),noticedAt=new Map(),spoke=new WeakSet()
 let fromX,fromZ,fromDeck,raining,nextWord=0
 // Sample a passing step, not a stationary player or a change of scene.
 function passing(q,ship){
  if(!q){fromX=undefined;return}
  const now=g.clock,d=fromDeck===ship?hypot(fromX-q.x,fromZ-q.z):0
  fromX=q.x;fromZ=q.z;fromDeck=ship
  if(q.swim)wet=now
  if(g.weather?.rain>.65&&!q.inside){
   raining??=now
   if(now-raining>12)wet=now
  }else raining=null
  if(!(d>.32&&d<5)||q.swim||q.lift||g.p.flight||g.p.soar||now<nextWord||now-last<12||now-greeted<8)return
  if(g.mode!==(g.p.ship?.active?'nav':'play')||g.parley?.on||g.talking||g.fight||g.opening?.active||g.p.justice?.level||g.p.tuneEnd>g.w.time)return
  if(g.sound?.talking||g.sound?.captioned||g.sound?.main?.on?.length||g.sound?.street?.on?.length)return
  const s=g.p.ship
  if(ship!=null&&(s.board||s.fire||s.flood||s.hitAt>g.w.time-25||g.navPaused))return
  const key=noticed(g.p,now-wet<40,ship==null&&g.dogs?.heel?.())
  if(!key||now-noticedAt.get(key)<180)return
  const t=ship==null?g.townAt?.():null
  let speaker,line,who,nearest=4
  each(q,nearest,p=>{
   if(!p.at||p.population?.person?.visit||p.inn||p.contact||p.hold!=null||p.scene||p.busy||spoke.has(p)||now-met.get(p.id)?.at<90)return
   const a=p.at,u=a.x-q.x,v=a.z-q.z,r=hypot(u,v)
   if(r<1.15||r>=nearest||abs(q.y-a.y)>1.2||u*sin(q.yaw)-v*cos(q.yaw)<-.25*r)return
   const angle=a.a??p.who?.a??p.who?.group?.rotation.y-(t?.yaw||0)
   if(!(u*sin(angle)+v*cos(angle)>.25*r)||blocked(t,q,p,r))return
   const c=introduction(p),text=!c.child&&remark(key,c.voice,said)
   if(text){speaker=p;line=text;who=c;nearest=r}
  },ship)
  if(!speaker)return
  spoke.add(speaker);said.add(line);noticedAt.set(key,now);nextWord=now+75;last=now
  speaker.turn?.(q,{secs:2.7,gesture:'nod',passing:true})
  say(speaker,line,who,1,3)
 }
 function update(){
  audience.update()
  if(g.clock-asked<.4)return
  asked=g.clock
  const s=g.p?.ship,q=g.walker
  if(s?.active){
   streetVoice.stop()
   passing(g.p.deckhand?.ship===s.id?g.p.deckhand:null,s.id)
   off=null;trip??={known:new Set(s.known||[]),rough:-999,start:g.w.time}
   if(!s.anchor&&weatherAt(g.w.time,s.x,s.z).storm>.5)trip.rough=g.clock
   return
  }
  if(q?.aboard&&s){streetVoice.stop();passing(shipLocal(s,q),s.id);return}
  passing(q?.deck?null:q)
  const t=q&&!q.deck&&!q.swim&&!g.p.flight&&g.townAt?.()
  streetVoice.update(q,t,last)
  if(!t)return
  if(trip){
   const news=g.clock-trip.rough<150?'rough':trip.known.has(t.port.id)?'':'landed'
   off=news&&{news,town:t.port.id,until:g.clock+110};trip=null
  }
  if(!off||g.mode!=='play'||g.parley?.on)return
  if(off.town!==t.port.id||g.clock>off.until){off=null;return}
  if(g.p.justice?.level||armedTool(g.p.tool)||g.fight||g.clock-last<4||g.sound?.main?.on?.length)return
  const p=near(q)
  if(p&&p.place===t.port.id&&!p.busy&&!business(p)&&(speaks(p.people)||/^folk-/.test(introduction(p).voice))&&use(p,q,null,off.news))off=null
 }
 // Keep page choice indices intact. A job can have rewards and saved
 // decisions tied to its original index, including on a second page.
 function extend(key,list){
  const p=population(key)
  if(!p)return
  for(const a of options(p))list.push({i:'extra/'+list.length,say:a.label,runAction(){
   const current=population(key)
   if(!current||!actions.has(a)||!a.when(current))return
   if(!a.stay)g.resume()
   a.open(current)
  }})
  return p.population&&g.towns?.throng?.actor?.(p.who)
 }
 // A menu may outlive its keeper. Resolve again at the counter, with the
 // same memory, shared pause and voice as a greeting on the street.
 function talkTo(key){
  const q=g.walker,p=population(key)
  if(!q||!p||p.role!=='vendor'||q.swim||q.lift||g.p.flight||g.p.soar)return false
  const d=hypot(q.x-p.at.x,q.z-p.at.z)
  if(d>4.2||abs(q.y-p.at.y)>1.3||blocked(g.townAt?.(),q,p,d))return false
  return use(p,q)
 }
 const api={near,each,action,options,extend,say,offer,talkTo,alarm,home,welcome,served,update,register,audience,soaked:()=>{wet=g.clock}}
 const population=peopleSources(g,register,api)
 return api
}
