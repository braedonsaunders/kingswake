import {shoreStories} from '../shared/shoreMemories.js'
import {mornings} from '../shared/shanty.js'
import {annisLesson} from './fencing.js'
import {startFrame} from '../shared/start.js'
import {distance} from '../shared/rules.js'
import {helmOf} from '../shared/crewmates.js'
import {jollyId} from '../shared/shipTrades.js'
import {firstFire,inWestBay,grove} from '../shared/firstFire.js'
import {hasFlag,flying} from '../shared/colours.js'
import {ours} from '../shared/flotilla.js'
import {gangway} from '../shared/gangway.js'
import {hulls} from '../shared/navy.js'
import {makeEvening} from './duskWatch.js'
import {padStart} from './startGroups.js'
import {pad,buttonNames} from './pad.js'
import {Mason} from './portsMason.js'
import {callanderBoom} from './bayWatch.js'
import {rowboat} from './backwoods.js'
import {bearingIce} from '../shared/ice.js'
import {lowHouse,narrows,rookBoat,archway,ironMooring} from '../shared/watchPlaces.js'
import {brokenDrum,crossing} from '../shared/tow.js'
import {pillows} from '../shared/fortyOars.js'
import {crossingMark,workAtChoice,workPose,benchWork,placeWork} from './oarWork.js'
import {dens,remembered,onHaddo} from '../shared/greatBeasts.js'
import {ownId,slipOf} from '../shared/skiffs.js'
import {rankOf} from '../shared/orders.js'
import {hullRunes} from '../shared/shipTrades.js'
import {balance} from '../shared/slipPatterns.js'
import {atPost,onStocks,haulPost,sling,spareNote} from '../shared/longSlip.js'
import {denSeason} from '../shared/encounters.js'
import {firstLook} from './firstLook.js'
import {markedLink,firstWitness} from '../shared/corkLine.js'
import {shoalMarks} from './shoal.js'
import {leads} from '../shared/orders/shoalwalkers.js'
import {calendar,seasonAt} from '../shared/season.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {workTalk} from '../shared/workTalk.js'
import {resident} from '../shared/regard.js'
import {castMember} from '../shared/cast.js'
import * as T from 'three'
import {absent,talkReach} from '../shared/citizens.js'
import {roomDoor} from '../shared/streets.js'
import {herbs} from '../shared/medicine.js'
import {wares} from '../shared/market.js'
import {activity,makeHandiwork} from './handiwork.js'
import {roadThreat} from '../shared/marches.js'
import {machines,ahead} from '../shared/transport.js'
import {ensurePlaceById} from './dialogueStream.js'

import {allJobs,openingQuestions,ready,resolvePerson,optionBlock,emptyJobs,getPlaces,offersOf,setTowns,jobById,readJob,stepCost,stepTarget,locateJob,stepTask,stepLog,guideLine,cutPassage,personMark,personSpot,bundleText,hasCost,missingText,parcelOf,escortOf,metres,jobKinds,sameCompany} from '../shared/jobs.js'

const {sin,cos,atan2,hypot,abs,max}=Math

export function createJobs(g,api){
 const blank=emptyJobs(),asked=new Set()
 const state=()=>g.p?.jobs||blank
 const player=()=>g.walker?{...g.p,travel:g.walker}:g.p
 const choiceBlock=(entry,o)=>optionBlock(g.w,player(),entry,o)
 function lead(id){
  const j=allJobs().find(j=>j._giver.place===id&&ready(j,state()))
  if(j)return {name:resolvePerson(j.giver,id,g.w.time)?.name,text:j.rumour||j.title}
 }
 const evening=makeEvening(g,api,sendOp)
 let waiting=null,help=null

 function trackedEntry(){
  const chart=api.chart()
  if(chart)setTowns(chart)
  const b=state()
  if(!b.track)return null
  const e=readJob(b.track,b,true,g.w)
  return e?.step||e?.offer?e:null
 }

 function outing(){
  const b=state(),o=b.outing
  if(!o||b.track!==o.track||g.w.time>=o.until||o.id==='litter'&&g.p.companion)return
  let text=o.text
  if(o.id==='airship'){
   const s=g.p.ship,move=s?.ballast
   if(s?.hull!=='packet')return
   const storm=weatherAt(g.w.time,s.x,s.z).storm>.5
   if(g.walker?.row&&g.walker.row===jollyId(s)){
    const key=pad.on?buttonNames[pad.map.interact]:'E'
    text='Row alongside '+s.name+' · '+key+' to climb aboard.'
   }else if(g.walker&&!g.walker.aboard)return
   else if(!s.active){
    if(!g.walker?.aboard)return
    text='Alongside · Walk ashore or press E at the wheel to cast off.'
   }else if(s.pilotage)text=s.pilotage.kind==='off'?'Casting off · Wait for the harbour turn before lifting off.':'Coming alongside · Stay aboard until the gangway is down.'
   else if(helmOf(g.players,s)!==g.p.id)text='Explore the cabin and the decks below. Take a station at the rail.'
   else if(move){
    const seconds=Math.max(1,Math.ceil(move.at+move.time-g.w.time))
    text=(move.b.y>move.a.y?'Rising':storm?'Storm · Landing':'Landing')+' · '+seconds+' s · Press E to leave the wheel and explore.'
   }else if(s.anchor&&Math.abs(s.speed)>.4)text='Anchored · Wait for the ship to stop.'
   else if(storm)text=s.mast?'Stormbound · Explore the deck until the wind drops.':'Storm · Press W to sail. Lift off when the wind drops.'
   else if(s.mast)text='At the mast · Press U to lift off.'
   else if(s.lift)text=(!s.anchor?'Press Space to anchor. ':'Press W to fly. ')+'Press U to land over deep water or at a mast.'
   else if(!s.anchor)text='Press Space to anchor. Press U to lift off.'
   else text='Press U to lift off. Press E to leave the wheel and explore.'
  }
  return {id:'~outing',kind:'Expedition',tag:'Starting point',title:o.title,text:pad.on?padStart(text):text}
 }
 // A plotted course to Sylhaven continues through two changes of task.
 // Keep the next action visible without taking the wheel away from the pilot.
 function crossingHint(s=g.p.ship){
  const p=g.p,b=state()
  if(b.track!==grove||b.open[grove]?.s!==0||!s||p.mate)return
  const fire=firstFire(p)
  if(fire){
   if(!fire.id&&inWestBay(s))return 'West Bay · Go ashore for a bonfire · 2 timber'
   return
  }
  if(b.warren||b.firstNight||!hasFlag(p,'elf')||inWestBay(s))return
  if(hulls[s.hull]?.tier<3)return 'Take the sloop from Still Water for Warren Bay'
  if(flying(s)!=='elf')return (pad.on?'Hold Y':'Tab')+' · Orders · Hoist the Elven fir before Warren Bay'
  return 'Sail between the lamps at Warren Bay'
 }
 function passage(home=false){
  const boats=g.w.province?.skiffs,q=g.walker
  let boat=boats?.[ownId(g.p)]
  // The stern passenger may have left their own canoe at Shanty Bay.
  if(q&&!q.row&&(!boat||distance(q,boat)>=40)&&!home){
   for(const p of g.players||[]){
    const other=boats?.[ownId(p)]
    if(other&&distance(q,other)<40&&(!boat||distance(q,other)<distance(q,boat)))boat=other
   }
  }
  return cutPassage(q,boat,pad.on?buttonNames[pad.map.interact]:'E',g.w,home)
 }
 // The sloop can be on either pier, with the skiff still on the other.
 // Cross on the strip of paving between the shops and the charter desk.
 function westQuay(town,e,line){
  const q=g.walker,p=g.p
  if(town?.port.id!=='west'||!q||q.swim||q.row||q.gang||q.aboard||q.deck||p.mate)return
  const fir=e.id===grove&&crossingHint(),out=e.id==='still.colours'&&line.afloat||fir
  if(out){
   const s=p.ship.hull==='skiff'?ours(g.w.province,p).find(o=>o.hull==='swift'&&o.port==='west'&&!o.active):p.ship
   const dock=s?.port==='west'&&gangway(api.chart(),g.w.province,s)
   if(!dock?.foot)return
   line.plank=true
   line.person=false
   line.target=dock.foot
   line.text='Go aboard '+s.name+' at the plank'+(fir?' · '+crossingHint(s):'')
  }else if(e.id!=='still.colours'||!line.target)return
  const a=town.local(q.x,q.z),b=town.local(line.target.x,line.target.z)
  const side=town.piers.find(o=>o.x>0)?.x
  if(!side)return
  // Once on the correct pier the plank itself is in sight.
  const from=a.z>5&&Math.abs(a.x-side)<3,to=b.z>8&&Math.abs(b.x-side)<3
  let x
  if(from&&!to)x=side
  else if(to&&(a.z<2.9||a.z>5&&Math.abs(a.x)<4))x=1.5
  else if(to&&Math.abs(a.x-side)>1)x=side
  else if(!to&&a.z>2.5&&a.x>2.25&&b.x<5)x=1.5
  if(x!==undefined){
   line.target={...town.world(x,3.9),name:'Quay'}
   line.person=false
  }
 }
 function guide(town,talkKey,fighting=false){
  const first=outing()
  // During a fight show the objective only when it is this very fight.
  if(first&&fighting&&!dens[state().outing.id])return null
  if(first)return {...first,spot:{},target:null,person:false}
  const e=trackedEntry()
  if(!e||fighting&&e.step?.do!=='clear')return null
  const line=guideLine(e,player(),g.w,g.population?.live,town,talkKey)
  if(g.w.shanty.phase==='raid'&&mornings.includes(e.id))return {...line,target:null,text:'Look back at Shanty Bay'}
  if(e.id==='shanty.morning'&&e.index===0&&g.walker?.row){
   const target=startFrame().at(4.38,45.5)
   return {...line,target,text:distance(g.walker,target)>6?'Row back to the landing at Shanty Bay':'Pull alongside the pier · '+(pad.on?buttonNames[pad.map.interact]:'E')+' to step ashore'}
  }
  if(e.id==='shanty.watch'){
   const boat=g.w.province.skiffs?.[ownId(g.p)],s=g.w.shanty
   if(!g.walker?.row&&boat)return {...line,target:boat,text:'Your canoe · '+(pad.on?buttonNames[pad.map.interact]:'E')+' to board at the landing'}
   if(s.wait!=null)return {...line,text:'Watch the village · Waiting for the others · '+Math.ceil(Math.max(0,60+s.wait-g.w.time))+' s'}
   if(line.spot.here)return {...line,text:'Stop rowing · '+(pad.on?'Fish on the wheel · Hold RT and release':'K to fish · Hold left mouse and release')}
  }
  if(e.step?.afloat)line.afloat=e.step.label
  if(e.id==='haddo.light'&&evening.ready())line.text='Light the ridge lamp now'
  // Both boats are called Thumb Knot. Point at this sailor's ladder
  // until aboard, then the wheel. Keep the ridge on the chart.
  if(e.id==='haddo.light'&&e.index===1&&g.walker&&!g.p.mate){
   const q=g.walker,s=g.p.ship
   if(s?.hull==='skiff'&&s.waiting&&!s.active&&hypot(s.x+35144,s.z-5006)<112&&distance(q,s)<180){
    const key=pad.on?buttonNames[pad.map.interact]:'E'
    if(!q.aboard)return {...line,person:false,target:{x:s.x,z:s.z,name:s.name},
     text:'Your Row-Skiff off the long pier · '+(q.row?'Row':'Swim')+' alongside · '+key+' to board'}
    const helm=g.dock?.()?.helm
    if(helm)return {...line,person:false,target:helm,text:'At the wheel · '+key+' to cast off for Haddo'}
   }
  }
  // The chart keeps Kit. From the ridge at night, point down to the
  // boat the sailor actually left, not across the bay to the far shore.
  if(e.id==='still.witness'&&!e.index&&g.walker&&!g.walker.row&&!g.walker.aboard){
   const q=g.walker,s=g.p.ship
   if(s?.active&&s.anchor&&s.hull==='skiff'&&hypot(s.x-q.x,s.z-q.z)<400&&onHaddo(api.chart(),q.x,q.z))
    return {...line,person:false,target:{x:s.x,z:s.z,name:s.name},text:'Return to your skiff at the water’s edge · Row to Still Water'}
  }
  if((e.id==='corkwater.line'||e.id==='shanty.cut')&&e.index===0&&g.p.gear?.skiff&&line.spot.range>65&&g.walker){
   const leg=passage(e.id==='shanty.cut')
   if(leg)return {...line,...leg}
  }
  if(fighting&&!(line.spot.range<=45))return null
  if(e.id==='tide.crossing'&&e.step?.rite==='light'&&line.spot.here&&g.p.spell==='light')
   line.text=(pad.on?'Hold RB':'Press /')+' to cast Weak Light on the glow in the water'
  const fire=e.step?.fire
  if(e.offer&&g.walker&&!g.walker.swim&&line.spot.range>60&&line.spot.range<240){
   if(e.id==='powder.keel')line.text='Turn left off the pier · '+line.text
   if(e.id==='elm.proof')line.text='Turn left past the inn · '+line.text
  }
  if(fire&&!fire.id&&inWestBay(g.walker)&&!g.walker.swim&&!g.walker.row&&!g.walker.aboard&&!g.walker.deck){
   line.text=g.p.goods.wood>=2?(pad.on?'D-pad down, then RT':'Press B, then click')+' · Bonfire on any free ground in West Bay':'Fell a tree for two timber'
   line.target=null
  }
  if(line.target&&e.job.order==='redwake'&&line.target.name!=='Door'){
   // Keep the cue above the deck or water instead of the lake bed.
   line.target.y=line.spot.target?.y??Math.max(0,api.chart()?.height(line.target.x,line.target.z)??0)
  }
  if(e.step?.rite==='window'&&line.spot.range<16)line.target=null
  const k=e.step?.do==='bring'&&e.step.good
  if(k&&g.walker&&herbs[k]&&!g.walker.aboard&&!g.walker.row){
   const need=missingText(g.p,stepCost(e.step))
   if(need){
    const patch=g.herbs?.nearest(g.walker,k)
    line.text=need+' · '+herbs[k].from
    if(patch){
     line.target=roomDoor(town,g.walker,patch)||patch
     line.person=false
    }
   }
  }
  westQuay(town,e,line)
  // Until we clear the doorway, the next speaker may be straight through
  // a wall. Keep their real location on the chart.
  const hall=g.great?.on,inside=hall&&line.target&&g.great.inside()
  if(inside){
   const to=hall.local(line.target),{X,Z}=hall.q
   if(abs(to.x)>X||abs(to.z)>Z)line.target={...hall.at(0,1.5,Z+.6),name:'Door'}
  }
  return line
 }

 function pin(){
  const info=guide(),target=info?.spot.target
  if(!target||target.anywhere)return null
  if(info.afloat&&g.p.ship?.active&&!g.walker){
   const tip=info.spot.here?'':'Slow down · Come within '+target.r+' m'
   return {x:target.x,z:target.z,name:info.afloat,job:true,tip}
  }
  return {x:target.x,z:target.z,name:info.title,job:true}
 }

 function list(){
  const b=state(),p=player(),w=g.w
  const Nearby=[],Active=[],Resolved=[],Rumours=[]
  for(const j of allJobs()){
   if(!ready(j,b))continue
   const e=readJob(j.id,b)
   e.spot=locateJob(e,p,w?.time,w)
   e.task=stepTask(e,p,w)
   Rumours.push(e)
   if(e.spot.range<180)Nearby.push(e)
  }
  for(const id of Object.keys(b.open||{})){
   const e=readJob(id,b,true,w);if(!e?.step)continue
   e.spot=locateJob(e,p,w?.time,w)
   e.task=stepTask(e,p,w)
   if(id==='haddo.light'&&evening.ready())e.logs[e.logs.length-1]=e.task='Light the ridge lamp now'
   Active.push(e)
   if(e.spot.here||e.spot.range<180)Nearby.push(e)
  }
  for(const id of Object.keys(b.done||{})){
   const e=readJob(id,b,false,w);if(!e)continue
   Resolved.push(e)
  }
  const rank=e=>(e.job.main?-500:0)+(e.spot.here?0:1)*100+(e.id===b.track?0:20)+Math.min(19,(e.spot.range||0)*.05)
  Nearby.sort((a,b)=>rank(a)-rank(b))
  Active.sort((a,b)=>rank(a)-rank(b))
  Rumours.sort((a,b)=>rank(a)-rank(b)||a.spot.range-b.spot.range)
  Resolved.reverse().sort((a,b)=>(b.job.main||0)-(a.job.main||0))
  return {Nearby,Active,Rumours,Resolved}
 }

 function sendOp(id,op,extra={}){
  const b=state(),rev=b.rev
  api.send('job',{id,op,rev,...extra})
  return rev
 }

 function waitChange(rev,onDone){
  const from=performance.now()
  if(waiting)clearInterval(waiting)
  waiting=setInterval(()=>{
   const b=state()
   if(b.rev!==rev){clearInterval(waiting);waiting=null;onDone(b);return}
   if(performance.now()-from>2400){clearInterval(waiting);waiting=null}
  },50)
 }

 // The line spoken at the end may point further east than the next stop.
 // Follow this player's pin, including a lead taken before the main road.
 function nextSpeaker(id){
  const b=state(),from=jobById(id)
  if(!from?.main&&!from?.personal)return ''
  // The tow casts off without a conversation. Its completion message can
  // arrive before the journal does, while the old pin is still in place.
  const next=b.track===id?from.onward:b.track
  if(!next||b.done[next])return ''
  if(id==='shanty.morning'&&next==='shanty.cut'&&g.p.gear?.skiff)return passage(true)?.text||''
  if(id==='shanty.cut'&&next==='corkwater.line'&&g.p.gear?.skiff)return passage()?.text||''
  const job=jobById(next)
  if(!job?.main&&!job?.personal)return ''
  const step=b.open[next]?readJob(next,b)?.step:job.steps[0]
  if(step?.do!=='ask')return ''
  const at=stepTarget({job,step},g.w.time,g.w,g.p.id)
  return at?.name?'Next · '+at.name+(at.area?' at '+at.area:''):''
 }

 function talkDone(site,mark,entry,after,reward){
  const text=after||entry.after||'Thank you for the help.'
  const gain=bundleText(reward||entry.reward)
  const last=entry.id==='night.watch'
  const tail=last?'':[nextSpeaker(entry.id),entry.id==='still.colours'&&entry.logs.at(-1),gain&&'Received  ·  '+gain].filter(Boolean).join('  ·  ')
  const narration=entry.job.guest||entry.job.order==='tidecallers'
  api.converse(site,{...mark,talk:{exact:!narration&&mark.talk?.exact,voice:narration?undefined:mark.talk?.voice,name:mark.talk?.name||entry.job.title,title:entry.job.title,tale:entry.job.title,
   nodes:{first:{text,tail,leave:last?'Return to the lake':'Continue',choices:[]}}}})
 }

 function ask(town,role,face,more){
  const who=castMember(town,role)
  if(!who)return
  const {nodes,choices}=workTalk(g,resident(town,role),who.name,town,role)
  const back={say:'Back to business.',more:true}
  for(const page of Object.values(nodes))page.choices.push(back)
  nodes.first={text:who.lines.again?.[0]||who.lines.hello[0],choices:[...choices,back]}
  api.converse({id:town},{id:role,face,talk:{name:who.name,voice:who.name,nodes},pick(o){
   if(o.more){more();return true}
  }})
 }
 // The guide already includes the instruction. Keep the log in the
 // journal if the player has just read those exact words in the room.
 function update(job,next,kind,log){
  const {text}=guideLine(next,player(),g.w)
  if(job.order==='tidecallers'&&!job.contact){
   g.places?.say?.(job.title,log||text,{kind,reading:true,time:6,note:log?text:''})
  }else g.places?.say?.(job.title,log||stepTask(next,player(),g.w),{kind,reading:true,time:6,note:text})
 }
 async function showOffer(place,person,job,face,more){
  if(job?._slim){
   if(g.walker&&face)g.parley?.face(face)
   try{await ensurePlaceById(job._place)}catch{return}
   job=jobById(job.id)||job
  }
  const site={id:place.id,name:place.name}
  const occ=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
  const title=job.letter?'A sealed letter from '+job.guest:job.guest?job.guest+', guest of '+person.name:occ?person.name+', '+occ:person.name
  let lead
  if(job.order==='shoalwalkers'&&!job.contact){
   const lines=leads[job.id.split('.')[1]]||{},p=player(),q=p.travel||p.ship,w=g.w
   lead=lines[p.jobs.done[job.requires[0]]?.e]||lines[p.look?.people||'human']||
    lines[calendar(w).season.toLowerCase()]||(isNight(w.time)&&lines.night)||
    (q&&weatherAt(w.time,q.x,q.z).rain>.3&&lines.rain)
  }
  let offer=job.offer
  if(job.personal&&job.lead){
   const p=player()
   if(job.id==='still.coats'?p.seaFlags?.night!=null:job.id==='salt.dawn'?p.seaFlags?.raid!=null:
     remembered(p,job.id==='lamp.wick'?'quarrywarden':job.id==='carry.cradle'?'longcarry':'galebreaker'))offer=job.lead
  }
  const pay=job.main?'':bundleText(job.reward)
  const choices=[
   {say:job.ask||'I will do it.',accept:1,step:true,extra:pay||''},
   ...(more?[{say:'Something else',more:1}]:[])
  ]
  const voice=job.guest||(job.id.startsWith('shore.')||place.roadside||job.order==='redwake'||job.order==='tidecallers'&&!job.contact?person.name:undefined)
  api.converse(site,{id:person.id,face,story:!!(job.main||job.personal),
   talk:{exact:!!voice,voice,name:title,title:job.title,tale:job.title,nodes:{first:{lead:lead||'',line:offer,text:lead?lead+' '+offer:offer||'Could you lend a hand?',leave:'Not right now',choices}}},
   leave(){sendOp(job.id,'decline')},
   pick:c=>{
    if(c.more){more();return true}
    if(!c.accept)return false
    if(openingQuestions.has(job.id))asked.add(job.id)
    const rev=sendOp(job.id,'accept')
    waitChange(rev,b=>{
     const next=readJob(job.id,b)
     api.resume()
     if(next?.step)update(job,next,'Job taken')
    })
    return true
   }})
 }

 async function showStep(entry,face,more,worked=false){
  if(entry?.job?._slim){
   if(g.walker&&face)g.parley?.face(face)
   try{await ensurePlaceById(entry.job._place)}catch{return}
   entry=readJob(entry.id,state(),true,g.w)||entry
   if(!entry?.step)return
  }
  const {id,job,step}=entry,w=g.w,p=player()
  const spot=locateJob(entry,p,w?.time,w)
  const place=getPlaces().find(o=>o.id===job._place)||{id:job._place,name:spot.area||'Settlement'}
  const who=spot.who
  const at=step.who||step.to||''
  const site={id:typeof at==='string'&&at.includes('.')?at.split('.')[0]:place.id,name:spot.area||place.name}
  const whoOcc=who&&(who.craft||who.role||(typeof who.trade==='string'?who.trade:''))
  const name=step.guest?step.guest+', guest of '+who.name:who?(whoOcc?who.name+', '+whoOcc:who.name):step.label||job.title
  const voice=step.guest||(place.roadside||job.order==='redwake'||job.order==='tidecallers'&&!job.contact?who?.name:undefined)
  const mark={id:who?.id||'step',face,story:!!(job.main||job.personal),talk:{exact:!!voice,voice,name,title:job.title,tale:job.title,nodes:{}}}

  if(!who&&!step.work&&firstWitness(id)){
   if(id==='corkwater.line'&&step.afloat&&spot.here)sendOp(id,'alongside')
   mark.focus=firstLook(entry,api.chart())
   if(mark.focus)mark.talk.name=mark.focus.name
  }
  if(step.do==='ask'&&firstWitness(id))mark.listen=key=>{
   if(g.players?.length>1)sendOp(id,'listen',{page:key==='first'&&mark.talk.nodes.answer?'offer':key==='first'||key==='answer'?'step':key})
  }
  const craft=step.do==='mend'&&activity(entry)&&hasCost(p,stepCost(step))
  if((step.do==='find'&&step.work||craft)&&!worked&&g.handiwork){
   api.resume()
   g.handiwork.begin(entry,()=>{
    const next=readJob(id,state(),true,g.w)
    if(!next?.step||next.index!==entry.index)return
    if(step.release){
     if(g.walker){g.walker.pitch=-.08;g.walker.yaw=step.yaw+.48}
     sendOp(id,'step')
     return
    }
    showStep(next,face,more,true)
   })
   return
  }
  if(step.do==='choose'){
   const choices=(step.options||[]).map((o,i)=>({say:o.say,choice:i,step:true,why:choiceBlock(entry,o),cost:o.cost}))
   const action=!worked&&g.handiwork&&activity(entry)
   if(action){
    const why=choices.every(o=>o.why)?choices[0].why:''
    if(step.before)choices.length=0
    choices.push({say:action[1],work:true,step:true,why})
   }
   if(more)choices.push({say:'Something else',more:1})
   mark.talk.nodes.first={text:action&&step.before||step.text||'What will you do?',leave:'Decide later',choices}
   mark.pick=c=>{
    if(c.more){more();return true}
    if(c.work){
     api.resume()
     g.handiwork.begin(entry,choice=>{
      const next=readJob(id,state(),true,g.w)
      if(!next?.step||next.index!==entry.index)return
      if(choice===undefined)return showStep(next,face,more,true)
      mark.pick({choice})
     })
     return true
    }
    if(c.choice===undefined)return false
    const rev=sendOp(id,'step',{choice:c.choice})
    waitChange(rev,b=>{
     const next=readJob(id,b,true,g.w)
     if(!next||next.done)return talkDone(site,mark,next||entry)
     const ns=locateJob(next,player(),g.w?.time,g.w)
     if(ns.here&&(next.step?.do==='choose'||ns.personKey&&ns.personKey===spot.personKey))return showStep(next,face,more)
     api.resume()
     update(job,next,'Updated')
    })
    return true
   }
   api.converse(site,mark)
   return
  }

  let say='Continue',reason='',extra='',cost=null
  if(step.do==='find'&&!step.stone){say=step.label&&!step.label.startsWith('Look at ')?step.label:'Note it down'}
  else if(step.do==='ask'){say='Go on'}
  else if(step.do==='bring'){
   cost=stepCost(step)
   say='Hand over '+bundleText(cost)
   reason=missingText(p,cost)
  }else if(step.do==='mend'){
   cost=stepCost(step)
   say=(step.label||'Mend')+(cost&&Object.keys(cost).length?' ('+bundleText(cost)+')':'')
   reason=missingText(p,cost)
  }else if(step.do==='escort'){
   say='Come along with me'
  }else if(step.do==='carry'){
   const bag=parcelOf(w,p.id,id)
   if(bag?.dropped)reason='Pick up '+(step.parcel||'the parcel')+' first'
   say='Deliver '+(step.parcel||'the parcel')
  }
  const choices=[{say,doStep:1,step:true,why:reason,extra,cost},...(more?[{say:'Something else',more:1}]:[])]
  // Don't describe a handover that hasn't happened. Use the same sources
  // as the market, and explain how to get rounds out of a fallen tree.
  const missing=reason&&cost?Object.keys(cost).filter(k=>!hasCost(p,{[k]:cost[k]})):[]
  const sources=missing.map(k=>k==='wood'?'Use your axe to fell a tree, split the trunk and pick up the timber.'
   :wares[k]?.from?wares[k].name+' · '+wares[k].from:'').filter(Boolean)
  let text=missing.length?sources.join('  ·  '):step.text
  const won=step.won
  if(won&&(won.beast?remembered(p,won.beast):won.flag==='queen'?brokenDrum(p,w):p.seaFlags?.[won.flag]!=null||w.fleet?.hunts?.[won.flag]?.lost?.[0]||p.jobs?.orders?.wakewrights?.prints?.[won.flag]))text=won.text
  if(entry.record?.service&&step.floor<0)text=spareNote+'\n\n'+text
  if(id==='still.witness'&&!entry.index&&p.jobs.done['corkwater.line']?.b?.[0]===1)
   text=markedLink+text
  mark.talk.nodes.first={text:text||stepTask(entry,p,w),leave:'Leave',choices}
  // At the handover, keep Sella's recorded words intact. The parting
  // warning sits beneath them only while the lake is open.
  if(id==='corkwater.line'&&step.who==='corkwater.sella'&&entry.index===job.steps.length-1&&!seasonAt(w).ice)
   mark.talk.nodes.first.tail='“Sail east soon. Last time winter caught us, we walked home carrying the oars.”'
  const home=id==='shanty.morning'&&entry.index===3
  if(step.do==='ask'&&!asked.has(id)&&(home||!entry.index&&(openingQuestions.has(id)||mornings.includes(id)))){
   const nodes=mark.talk.nodes
   nodes.answer=nodes.first
   nodes.first={text:job.offer,leave:'Leave',choices:[{say:job.ask,to:'answer',step:true},...choices.slice(1)]}
  }
  if(id==='corkwater.line'&&!entry.index){
   // The same testimony is available inside the errand and on every visit.
   const nodes=mark.talk.nodes
   choices[0].say='I’ll go out to him.'
   for(const [key,say,lines] of who.lines.questions){
    choices.splice(choices.length-1,0,{say,to:key+0})
    lines.forEach((text,i)=>nodes[key+i]={text,choices:i+1<lines.length?[{say:'Go on.',to:key+(i+1)}]:choices})
   }
  }
  function onward(b){
   const next=readJob(id,b,true,g.w)
   if(next?.done&&next.after===step.text){
    api.resume()
    g.places?.say?.(job.title,next.end,{kind:'Completed',time:7,note:bundleText(next.reward)})
    return
   }
   if(!next||next.done)return talkDone(site,mark,next||entry)
   const ns=locateJob(next,player(),g.w?.time,g.w)
   if(ns.here&&(next.step?.do==='choose'||ns.personKey&&ns.personKey===spot.personKey))return showStep(next,face,more)
   api.resume()
   update(job,next,'Updated',job.order==='tidecallers'&&step.log===text?'':stepLog(step,g.w))
  }
  mark.pick=c=>{
   if(c.more){more();return true}
   if(c.to==='answer')asked.add(id)
   if(!c.doStep)return false
   // The other reader can turn this page while it is still on screen.
   // Show the shared result without sending a second step for the new page.
   const book=state(),open=book.open[id]
   if((job.main||job.personal)&&(!open||(open.s||0)!==entry.index)){
    if(open||book.done[id])onward(book)
    else api.resume()
    return true
   }
   const rev=sendOp(id,'step',step.work==='supper'?{cook:true}:{})
   // Another hand can have moved this same control with the prompt
   // still open. Don't wait for a second journal change to show the deck.
   if(step.launchControl){api.resume();return true}
   waitChange(rev,onward)
   return true
  }
  api.converse(site,mark)
 }

 // A speaker can have several jobs, including work already in hand.
 function conversations(placeId,personId,face,more){
  setTowns(api.chart())
  const b=state(),w=g.w,who=resolvePerson(placeId+'.'+personId,'',w.time)
  if(!who||absent(w,who.key))return []
  const list=[]
  for(const id of Object.keys(b.open)){
   const e=readJob(id,b)
   if(e?.step&&stepTarget(e,w.time,w,g.p.id)?.personKey===who.key)
    list.push({job:e.job,current:id===b.track,run:()=>showStep(e,face,more)})
  }
  for(const job of offersOf(placeId,personId,b)){
   const place=who.place||{id:placeId,name:who.placeName}
   list.push({job,run:()=>showOffer(place,who.person,job,face,more)})
  }
  return list.sort((a,b)=>Number(!!b.current)-Number(!!a.current)||(b.job.main||0)-(a.job.main||0))
 }
 // Speakers offer their work in conversation. These prompts are for objects and places.
 function offer(){
  const q=g.walker,w=g.w,p=player()
  if(!q||q.ride||q.deck||p.hp<=0)return null
  if(q.swim&&!Object.keys(p.jobs?.open||{}).some(id=>readJob(id,p.jobs)?.step?.wet))return null
  if(roadThreat(w,q)||evening.ready()&&p.jobs?.open?.['haddo.light']?.s===1){
   // Keep the player's hands free to dodge. The Borrower can be on
   // the wick before the first sailor gets to it.
   const id='haddo.light',e=p.jobs?.open?.[id]&&readJob(id,p.jobs)
   if(e?.step?.do!=='find'||!evening.ready()&&!denSeason(api.chart(),dens.borrower,w.time,w))return null
   const at=stepTarget(e,w.time,w,p.id)
   if(hypot(at.x-q.x,at.z-q.z)>at.r)return null
   return {at,urgent:true,text:'Light the ridge lamp',go:()=>sendOp(id,'step')}
  }
  const wait=evening.offer(q)
  if(wait)return wait
  const b=state()
  let best=null,score=9
  const consider=(v,at,item)=>{
   const d=at?hypot(at.x-q.x,at.z-q.z):0
   const turn=at?abs(atan2(sin(atan2(at.x-q.x,q.z-at.z)-q.yaw),cos(atan2(at.x-q.x,q.z-at.z)-q.yaw))):0
   const s=v+d+turn*.9
   if(at&&(d>1&&turn>1.35)||s>=score)return
   score=s;best={at,...item}
  }
  // A traveller can come across the remains before meeting the teller.
  for(const job of shoreStories){
   if(b.track===job.id||b.open?.[job.id]||b.done?.[job.id])continue
   for(const step of job.steps){
    if(!step.stone||hypot(step.x-q.x,step.z-q.z)>2.6)continue
    const who=resolvePerson(job.giver,'',w.time,false,w)
    if(who)consider(1,workPose({job,step},w),{focus:true,text:'Find '+who.name+'  ·  '+job.title,go:()=>sendOp(job.id,'track')})
   }
  }
  if(atPost(q)&&rankOf(p,'wakewrights')>=3&&!p.shipless&&!p.mate){
   const s=p.ship,keys=Object.keys(hullRunes),key=keys[(keys.indexOf(s.rune)+1)%keys.length]
   if(!onStocks(s))consider(.3,haulPost,{focus:true,text:'Haul your ship onto the east blocks',go:()=>api.send('fleet',{op:'send',uid:s.uid,blocks:true})})
   else if(rankOf(p,'wakewrights')>=4)consider(.3,haulPost,{focus:true,
    text:(s.rune==='even'?balance(s)+' · ':'')+'Cut '+hullRunes[key][0]+' into your keel',
    go:()=>api.send('fleet',{op:'rune',uid:s.uid,rev:s.rev,key})})
  }
  if(help&&w.time<help.until&&Math.abs(q.y+1.2)<.45&&hypot(sling.x-q.x,sling.z-q.z)<=sling.r){
   const {id,by,name}=help
   return {at:sling,focus:true,text:'Set the yellow sling · '+name+' holds the winch',go:()=>{help=null;sendOp(id,'lend',{by})}}
  }
  // Dropped parcels belonging to the player or a nearby company/clan friend.
  for(const bag of Object.values(w.province?.jobs?.parcels||{})){
   if(!bag.dropped||hypot(bag.x-q.x,bag.z-q.z)>4)continue
   const owner=bag.owner===p.id?p:(g.players||[]).find(o=>o.id===bag.owner)
   if(bag.owner===p.id||sameCompany(w,p,owner)){
    consider(.4,bag,{focus:true,text:'Pick up '+(bag.label||'parcel'),go:()=>sendOp(bag.jobId,'pickupParcel')})
   }
  }
  for(const id of Object.keys(b.open||{})){
   const e=readJob(id,b,true);if(!e?.step||q.row&&e.step.work||q.swim&&!e.step.wet)continue
   if(e.step.row&&!q.row){
    const at=slipOf(api.chart(),e.step.row),boat=w.province.skiffs?.[e.step.row]
    if(at&&hypot(at.x-q.x,at.z-q.z)<4.5&&(!boat||hypot(boat.x-q.x,boat.z-q.z)>4))
     consider(.72,at,{focus:true,text:'Bring the boat back to the slip',go:()=>sendOp(id,'relaunch')})
   }
   const t=stepTarget(e,w?.time,w,p.id)
   if(!t||t.anywhere)continue
   // Off duty, a keeper’s spot is the doorstep. Call through the door
   // for an open errand without putting a second person in the street.
   if(t.hidden){
    if(e.step.do==='ask'&&hypot(t.x-q.x,t.z-q.z)<=talkReach&&!absent(w,t.personKey))
     consider(.8,t,{urgent:id===b.track&&firstWitness(id),focus:true,text:'Knock for '+t.name,go:()=>showStep(e,null,null)})
    continue
   }
   if(!t||t.anywhere||t.hidden||t.dive)continue
   const d=hypot(t.x-q.x,t.z-q.z)
   if(d>(e.step.yaw!=null||e.step.post?t.r:max(t.r||4.5,3.5)))continue
   if(e.step.wet&&!t.ice&&!(q.swim&&q.depth>=1.05))
    return {at:t,text:'Dive down to the mark',go:()=>{}}
   if(e.step.trick==='duel'&&d<=t.r)return {at:t,urgent:true,focus:true,text:'Surrender to Patch',go:()=>sendOp(id,'surrender')}
   if(e.step.rite||id==='shanty.watch'||g.w.shanty.phase==='raid'&&mornings.includes(id))continue
   if(e.step.site||t.kind==='choose'&&!t.who||t.kind==='find'||t.kind==='mend'){
    // Either seat can reach down, even when the float slips astern.
    if(q.row&&id==='corkwater.line'&&e.step.afloat&&d<=t.r)
     return {at:t,focus:true,text:e.step.label,go:()=>showStep(e,null,null)}
    // Two hands often share the same winch. Let either work it without
    // opening a trade with the other person standing over the handle.
    let urgent=e.step.onSunday&&d<=t.r&&abs(q.y-t.y)<.45
    // The millers walk between the wheel and the door. Looking at the
    // tool should use it. Turn to the miller to talk or trade instead.
    if(id===b.track&&d<=t.r&&!q.row){
     if(mornings.includes(id))urgent=true
     if(e.step.site==='powder.work'||e.step.work==='joint')urgent=true
     // Both readers can face the chalk ring through the same doorway
     // without offering a trade to the one in front.
     if(id==='shanty.morning'&&(e.index===0||e.index===2||e.index===4)&&(t.x-q.x)*sin(q.yaw)-(t.z-q.z)*cos(q.yaw)>.85*d)urgent=true
     const work=e.step.work&&e.step.yaw!=null?e:workAtChoice(e)
     if(work){
      const at=workPose(work,w),dx=at.x-q.x,dz=at.z-q.z
      if(abs(q.y-at.y)<.64&&dx*sin(q.yaw)-dz*cos(q.yaw)>.72*hypot(dx,dz))urgent=true
     }
    }
    consider(.8,t,{urgent,underwater:e.step.wet&&!t.ice,focus:true,text:'<em class="tale">'+((e.step.winter?stepTask(e,p,w):e.step.label)||(t.kind==='mend'?'Mend':'Look closely'))+'</em>',go:()=>showStep(e,null,null)})
   }else if(t.kind==='reachRetry'){
    consider(.7,t,{focus:true,text:'<em class="tale">Try again  ·  '+e.job.title+'</em>',go:()=>sendOp(id,'retry')})
   }else if(t.kind==='carryPlace'||t.kind==='bringPlace'){
    const act=t.kind==='carryPlace'?'Deliver '+(e.step.parcel||'parcel'):'Bring '+bundleText(stepCost(e.step))
    consider(.95,null,{focus:false,text:act+'  ·  <em class="tale">'+e.job.title+'</em>',go:()=>showStep(e,null,null)})
   }
  }
  return best
 }

 // Something a friend has taken on, and there is still time to say yes to.
 function rail(){
  const p=g.p,w=g.w
  if(!p?.ship?.active||p.travel||p.hp<=0)return
  for(const id of Object.keys(p.jobs?.open||{})){
   if(!p.jobs?.open?.[id])continue
   const e=readJob(id,p.jobs)
   if(e?.step?.afloat&&locateJob(e,p,w.time,w).here)
    return {op:'job',id,text:e.step.label,go:()=>g.aside(()=>{
     g.navPaused=true
     showStep(e,null,null)
    })}
  }
 }
 const offered=new Map()
 const invited=()=>{const b=state();for(const [id,o] of offered)if(b.open?.[id]||b.done?.[id]||performance.now()>o.until)offered.delete(id);return [...offered.values()]}
 function event(m){
  if(m.op==='evening')return evening.event(m)
  if(m.op==='listen'&&g.mode==='play'&&!g.fight&&g.walker){
   g.parley.listen(m)
   return
  }
  if(m.op==='sling'){
   const fresh=!help||help.by!==m.by||help.until<g.w.time
   help=m
   if(fresh)g.places?.say?.('The short red line',m.name+' has the west winch. You can set the yellow sling east of the keel.',{kind:'Lend a hand',reading:true,time:6,note:'Your own job stays open.',aside:true})
  }
  if(m.op==='offer'){
   offered.set(m.id,{...m,until:performance.now()+300000})
   g.places?.say?.(m.title,m.name+' has taken this on. You can do it together.',{kind:jobById(m.id)?.main?'Main story':'Side quest',reading:true,time:7,note:'Stand beside '+m.name+' to join, or join in the menu',aside:true})
  }
  // Right after the blade, once the player has their hands back.
  if(m.op==='done'&&m.id==='shanty.morning'){
   let tries=12
   const ask=()=>{if(g.mode==='play')annisLesson(g);else if(--tries)setTimeout(ask,2000)}
   setTimeout(ask,7500)
  }
  if(m.op==='done'&&g.mode!=='dialog'){
   // The last grip lets the boats go without a dialogue box. Give Sal
   // her call over the water, before the account of the journey home.
   if(m.id===crossing.id){
    const call=crossing.steps.at(-1).text
    g.places?.say?.(m.title,call,{reading:true,time:5,urgent:true,now:true})
    g.sound?.say?.(call,{exact:true,subtitle:false,rank:4,wait:1})
   }
   const gain=bundleText(m.reward),lesson=m.id==='still.colours'&&stepLog(jobById(m.id).steps.at(-1),g.w)
   g.places?.say?.(m.title,m.after||'Job complete.',{kind:'Completed',reading:true,time:7,note:m.id==='night.watch'?'':lesson||nextSpeaker(m.id)||(gain?'Received '+gain:'')})
  }
 }

 return {
  evening,state,outing,crossingHint,why:choiceBlock,lead,ask,pinned:()=>!!trackedEntry(),guide,pin,list,offer,rail,conversations,event,
  joinOrder:id=>sendOp(id,'joinOrder'),
  leaveOrder:id=>sendOp(id,'leaveOrder'),
  atone:id=>sendOp(id,'atone'),
  track:id=>sendOp(id,'track'),
  abandon:id=>sendOp(id,'abandon'),
  titleOf:id=>readJob(id,state())?.job.title,
  invited,join:id=>sendOp(id,'join'),share:(id,to)=>sendOp(id,'share',{to}),
  choose:(id,choice)=>sendOp(id,'step',{choice}),
  dropParcel:id=>sendOp(id,'dropParcel'),
  pickupParcel:id=>sendOp(id,'pickupParcel'),
  hail:(id,choice)=>sendOp(id,'hail',{choice}),
  retry:id=>sendOp(id,'retry'),
  restartEscort:id=>sendOp(id,'restartEscort'),
  escortOf:id=>escortOf(g.w,g.p?.id||0,id),
  changes:()=>g.w?.province?.jobs?.changes||{},
  markOf:(placeId,personId)=>personMark(placeId,personId,state(),g.w,g.p?.id||0),
  kindInfo:k=>jobKinds[k]||{label:'Job',icon:'compass'},
  metres,bundleText,stepCost,hasCost,missingText
 }
}

// 3D overhead marks, visible carried/vehicle/dropped parcels, and live escorted NPCs.
// Built lazily when near and disposed on leave. Shared geometries and materials; no new shadow lights.
export function makeJobMarks(scene,chart,g,palette){
 const tricks=shoalMarks(scene,chart,g,palette)
 setTowns(chart)
 const hands=g.handiwork=makeHandiwork(scene,g)
 const root=new T.Group();root.name='Job marks';scene.add(root)
 const items=new Map()
 const geoDiamond=new T.OctahedronGeometry(.18,0)
 const geoBar=new T.BoxGeometry(.09,.36,.09)
 const geoDot=new T.BoxGeometry(.1,.1,.1)
 const geoSpot=new T.OctahedronGeometry(.22,0)
 const geoParcel=new T.BoxGeometry(.44,.32,.34)
 const geoStrap=new T.BoxGeometry(.46,.07,.36)
 const matOffer=new T.MeshBasicMaterial({color:0xffd36b})
 const matStep=new T.MeshBasicMaterial({color:0x8be6c8})
 const matSpot=new T.MeshBasicMaterial({color:0xffe49e,transparent:true,opacity:.85})
 const matParcel=new T.MeshStandardMaterial({color:0x8c643b,roughness:.9})
 const matStrap=new T.MeshStandardMaterial({color:0x473322,roughness:.85})

 function buildParcelMesh(withGlint){
  const grp=new T.Group()
  const box=new T.Mesh(geoParcel,matParcel);box.position.y=.16
  const strap=new T.Mesh(geoStrap,matStrap);strap.position.y=.16
  grp.add(box,strap)
  if(withGlint){
   const glint=new T.Mesh(geoDiamond,matOffer);glint.position.y=.68
   grp.add(glint)
  }
  return grp
 }

 const woodwork=new Map()
 function build(kind,fixed,entry){
  if(entry&&!woodwork.has(kind)){
   const root=new T.Group()
   if(entry.boom){
    const b=new Mason()
    callanderBoom(b,entry.lit)
    root.add(b.finish(g.sites.palette))
    if(entry.boat)rowboat({root},rookBoat.x-narrows.x,rookBoat.z-narrows.z,1.57,{rest:true,y:entry.frozen?.11:0})
    // The chains lead right to the hawse holes in the existing siege hull.
    const links=new Mason()
    for(const d of [-1,1])for(let j=0;j<27;j++){
     const m=links.at(ironMooring.x-narrows.x-6-.87*j,24-j,ironMooring.z-narrows.z+d*(19+.43*j),d*.45)
     m.tube('plain',0x323736,Array.from({length:13},(_,i)=>{
      const a=i*Math.PI/6,w=.345*Math.sin(a),h=.73*Math.cos(a)
      return [.87*h+(j%2?w:0),h-(j%2?w:0),j%2?0:w]
     }),.107,6)
    }
    root.add(links.finish(g.sites.palette))
   }else benchWork.make(root,{},g,entry).update(0,0)
   woodwork.set(kind,root)
  }
  const grp=fixed?(woodwork.get(kind)||crossingMark(kind,palette)):new T.Group()
  if(fixed)woodwork.set(kind,grp)
  else if(kind==='offer'){
   const bar=new T.Mesh(geoBar,matOffer);bar.position.y=.22
   const dot=new T.Mesh(geoDot,matOffer);dot.position.y=-.08
   grp.add(bar,dot)
  }else if(kind==='step'){
   grp.add(new T.Mesh(geoDiamond,matStep))
  }else if(kind==='parcel'||kind==='pack'){
   grp.add(buildParcelMesh(kind==='parcel'))
  }else{
   grp.add(new T.Mesh(geoSpot,matSpot))
  }
  grp.userData.kind=kind
  root.add(grp)
  return grp
 }

 function findCarrierPose(id){
  if(g.p?.id===id)return g.walker||g.p.ship
  const other=(g.players||[]).find(o=>o.id===id)
  return other?.travel||other?.ship||null
 }

 function update(dt,camera){
  tricks.begin()
  hands.update(dt)
  const q=g.walker||camera.position,b=g.p?.jobs,w=g.w
  if(!q||!w){
   tricks.end()
   for(const m of items.values())m.visible=false
   return
  }
  const want=new Map(),targets=new Set(),t=g.clock||0,vehicles=w.province?.vehicles||{}

  if(b?.done?.['crown.keys']&&Math.abs(q.x-33117)<82){
   const step=jobById('crown.keys').steps.at(-1)
   if(hypot(q.x-step.x,q.z-step.z)<78){
    const entry={step,settled:true}
    want.set('thumb',{kind:'thumb-end',fixed:true,entry,...workPose(entry,w)})
   }
  }
  if(hypot(q.x-lowHouse.x,q.z-lowHouse.z)<145){
   const winter=calendar(w).season==='Winter'
   if(b?.open?.['rook.pay']?.s>0||b?.done?.['rook.pay']){
    const entry={step:jobById('rook.pay').steps[0],settled:true}
    want.set('latch',{kind:'latch-open',fixed:true,entry,...workPose(entry,w)})
   }
   want.set('cottage',{kind:'cottage-'+winter,entry:{step:{work:'cottage',yaw:0}},fixed:true,...lowHouse})
  }

  if((b?.open?.['night.door']||b?.open?.['night.watch'])&&hypot(q.x-narrows.x,q.z-narrows.z)<810){
   const lit=b.done['crown.keys']?.e!=='shut',boat=b.done['rook.pay']?.e==='come',frozen=bearingIce(chart,rookBoat.x,rookBoat.z)
   want.set('narrows',{kind:'boom-'+lit+boat+frozen,fixed:true,entry:{boom:true,lit,boat,frozen},...narrows,y:0,yaw:0})
  }
  if(hypot(q.x-archway.x,q.z-archway.z)<180){
   const winter=calendar(w).season==='Winter'
   want.set('arch',{kind:'arch-'+winter,fixed:true,entry:{step:{work:'arch',yaw:0}},...archway})
   const end=b?.done?.['night.watch'],s=end?3:b?.open?.['night.watch']?.s
   if(s!=null){
    const j=jobById('night.watch')
    for(let i=0;i<Math.min(2,s);i++){
     const step=j.steps[i],entry={step,settled:true}
     want.set(step.work,{kind:step.work+'-end',fixed:true,entry,...workPose(entry,w)})
    }
    if(end)want.set('food',{kind:'breakfast',fixed:true,entry:{step:{work:'breakfast',yaw:0}},x:40072.81,y:1.904,z:4940.82,yaw:Math.PI})
   }
  }

  // Active step spots (find, mend, reach, settlement drop-offs)
  for(const id of Object.keys(b?.open||{})){
   const e=readJob(id,b,true);if(!e?.step)continue
   const tgt=stepTarget(e,w.time,w,g.p?.id||0)
   if(e.job.order==='redwake'&&e.step.do==='choose'&&tgt)tricks.draw(e,tgt)
   if(e.job.order==='wakewrights'&&tgt&&(e.step.mould!=null||e.step.trace||e.step.split||e.step.rig||e.step.do==='clear'&&e.job.steps[e.index+1]?.ice?.rig||e.id==='sunday.knocks'&&e.index<4))tricks.draw(e,tgt)
   if(e.step.trick&&tgt){tricks.draw(e,tgt);continue}
   if(tgt?.personKey)targets.add(tgt.personKey)
   if(e.step?.work==='supper'){
    const who=stepTarget(readJob(id,b),w.time,w,g.p.id)
    if(who?.personKey)targets.add(who.personKey)
   }
   if(!tgt||tgt.anywhere||e.step.rite==='window'||hypot(tgt.x-q.x,tgt.z-q.z)>120)continue
   if(e.step.do==='choose'){
    // At the arch both pieces are already laid out, even after the watch.
    if(id==='night.watch')continue
    const entry=workAtChoice(e)
    if(entry){
     const kind=entry.step.work+'-'+(entry.settled?'read':'before')+'-'+!!tgt.ice
     want.set('work:'+id,{kind,entry,fixed:true,...workPose(entry,w)})
     continue
    }
   }
   if(e.step.work&&e.step.yaw!=null){
    if(e.step.tow){
     const peer={...e,step:e.job.steps[e.index+(e.index%2?-1:1)]}
     want.set('peer:'+id,{kind:peer.step.work+'-'+!!tgt.ice,entry:peer,fixed:true,...workPose(peer,w)})
    }
    if(hands.job!==id&&hypot(tgt.x-q.x,tgt.z-q.z)<55){
     // Keep the revealed face of the piece in view while the player reads it.
     e.settled=hands.solved(e)
     const kind=e.step.work+'-'+(e.record.b?.[0]||0)+'-'+!!tgt.ice+'-'+e.settled
     want.set('work:'+id,{kind,entry:e,fixed:true,...workPose(e,w)})
    }
    continue
   }
   if(e.step.site||tgt.kind==='find'||tgt.kind==='mend'||tgt.kind==='choose'&&!tgt.personKey||tgt.kind==='reach'||tgt.kind==='reachRetry'||tgt.kind==='carryPlace'||tgt.kind==='bringPlace'){
    const high=tgt.kind==='reach'||tgt.kind==='reachRetry'||tgt.kind==='carryPlace'||tgt.kind==='bringPlace'
    const y=(e.step.floor??(e.step.trace?0:e.step.gaff?1.29:tgt.y??chart.height(tgt.x,tgt.z)))+(high?1.8:.9)
    if(!g.parley?.inspecting)want.set('s:'+id,{kind:high?'step':'spot',x:tgt.x,y,z:tgt.z})
   }
  }

  // The rope pays out after the last grip. Keep both ends fast to
  // their actual posts for the whole departure, including on rejoin.
  const ago=w.time-b?.done?.['stair.tow']?.castOff
  if(ago>=0&&ago<39&&Math.abs(q.x-25325)<195&&Math.abs(q.z+4170)<195){
   for(const step of crossing.steps.slice(-2)){
    const e={id:crossing.id,job:crossing,step,settled:true}
    const kind=step.work+'-away-'+!!stepTarget(e,w.time,w)?.ice
    want.set('land:'+step.work,{kind,entry:e,fixed:true,...workPose(e,w)})
   }
  }
  // Leave the physical object beside the stone even without an errand.
  // The working copy occupies exactly the same spot while handled.
  for(const job of shoreStories)for(const [index,step] of job.steps.entries()){
   if(!step.stone||abs(step.x-q.x)>100||abs(step.z-q.z)>100)continue
   const id=job.id,record=b?.open?.[id],done=b?.done?.[id]
   if(want.get('work:'+id)?.entry?.step===step||hands.job===id&&record?.s===index)continue
   const settled=!!done||record?.s>index
   const entry={step,job,id,index,settled,record:done||record}
   const kind=step.work+(settled?'-kept':'-waiting')
   want.set(step.work,{kind,entry,fixed:true,...workPose(entry,w)})
  }
  tricks.end()
  // Visible carried parcels (dropped on ground, stowed in a vehicle, or carried on a player's back)
  for(const [pid,bag] of Object.entries(w.province?.jobs?.parcels||{})){
   if(bag.dropped){
    if(hypot(bag.x-q.x,bag.z-q.z)>120)continue
    const y=chart.height(bag.x,bag.z)
    want.set('bag:'+pid,{kind:'parcel',x:bag.x,y,z:bag.z,yaw:-(bag.yaw||0)})
   }else if(bag.vehicle&&vehicles[bag.vehicle]){
    const v=vehicles[bag.vehicle]
    if(hypot(v.x-q.x,v.z-q.z)>120)continue
    const at=ahead(v,-(machines[v.kind]?.back||1.1)*.72,0)
    want.set('bag:'+pid,{kind:'pack',x:at.x,y:(v.y||chart.height(at.x,at.z))+.86,z:at.z,yaw:-(v.yaw||0)})
   }else if(bag.carrier){
    const cp=findCarrierPose(bag.carrier)
    if(!cp||hypot(cp.x-q.x,cp.z-q.z)>110)continue
    // Hide directly inside the local player's first-person eye camera; visible in 3rd-person or on friends.
    const selfFirst=bag.carrier===g.p?.id&&hypot(camera.position.x-cp.x,camera.position.z-cp.z)<.75
    if(selfFirst)continue
    const yaw=cp.yaw||0
    const back=ahead({x:cp.x,z:cp.z,yaw},-.28,0)
    want.set('bag:'+pid,{kind:'pack',x:back.x,y:(cp.y??chart.height(cp.x,cp.z))+1.12,z:back.z,yaw:-yaw})
   }
  }

  const town=g.townAt?.()
  if(town?.port.id==='thorn'&&b?.done['elm.lift']||town?.port.id==='elm'&&(b?.open['elm.chain']||b?.done['elm.chain'])){
   const oars=town.port.id==='thorn',kind=oars?'oars':'ring',u=oars?3.19:2.98,v=oars?30:50
   const at=town.world(u,v)
   if(hypot(q.x-at.x,q.z-at.z)<64)want.set(kind,{kind,fixed:true,...at,y:town.level(u,v),yaw:-town.yaw})
  }
  const supper=b?.done['saint.graves']?.e
  if(supper==='hidden'||supper==='home'){
   const home=supper==='home'
   const bay=startFrame(),{x,z}=home?bay.at(14.0,-3):{x:-6393.81,z:-13452.31}
   if(hypot(q.x-x,q.z-z)<64)want.set('supper',{kind:supper,fixed:true,x,z,y:chart.height(x,z),yaw:home?-bay.yaw:.52})
  }
  const pot=b?.done['salt.casks']?.e
  if(town?.port.id==='salt'&&(pot==='gap'||pot==='whole')){
   const at=town.world(-9,-29)
   if(hypot(q.x-at.x,q.z-at.z)<55)want.set('pot',{kind:pot,fixed:true,...at,y:town.level(-9,-29),yaw:-town.yaw})
  }
  const carried=b?.open['carry.cradle']
  if(carried&&hypot(q.x+16784,q.z-11398)<85){
   for(const [i,{x,z}] of pillows.entries()){
    const kind=i?'pillow':carried.s?'pillow-south':'pillow-full'
    want.set('pillow'+i,{kind,fixed:true,x,z,y:chart.height(x,z)+(i?0:.09)})
   }
  }
  if(town&&g.mode!=='dialog')for(const n of town.npc){
   if(hypot(n.x-q.x,n.z-q.z)>95)continue
   const kind=personMark(town.port.id,n.role,b,w,g.p?.id||0,targets)
   if(kind)want.set('p:'+town.port.id+'.'+n.role,{kind,x:n.x,y:n.y+2.18,z:n.z})
  }
  // Overhead marks over nearby settlement people
  if(g.mode!=='dialog')for(const place of getPlaces()){
   const dx=place.x-q.x,dz=place.z-q.z,r=(place.r||60)+120
   if(dx*dx+dz*dz>r*r)continue
   for(const person of place.people||[]){
    const kind=personMark(place.id,person.id,b,w,g.p?.id||0,targets)
    if(!kind)continue
    const spot=personSpot(place,person,w.time)
    if(!spot||spot.hidden||hypot(spot.x-q.x,spot.z-q.z)>95||absent(w,spot.key))continue
    const at=g.population?.live.get(spot.key)||spot
    const y=(at.y??chart.height(at.x,at.z))+2.18
    want.set('p:'+spot.key,{kind,x:at.x,y,z:at.z})
   }
  }

  // The escort is a cast member. Its marker follows the same pose.
  if(g.mode!=='dialog')for(const id in w.province?.jobs?.escorts){
   const at=g.population?.live.get('escort.'+id)
   if(at&&!absent(w,at.key))want.set('e:'+id,{kind:'step',x:at.x,y:at.y+2.18,z:at.z})
  }

  for(const [k,m] of items){
   if(!want.has(k)||m.userData.kind!==want.get(k).kind){m.removeFromParent();items.delete(k)}
  }
  for(const [k,info] of want){
   let m=items.get(k)
   if(!m){m=build(info.kind,info.fixed,info.entry);items.set(k,m)}
   m.visible=true
   if(info.entry){placeWork(m,info);continue}
   const staticMesh=info.fixed||info.kind==='parcel'||info.kind==='pack'
   const bob=staticMesh?0:sin(t*2.8)*.08
   m.position.set(info.x,info.y+bob,info.z)
   // Keep a nearby mark clear of the face and compass at talking distance.
   if(!staticMesh)m.scale.setScalar(Math.min(1,camera.position.distanceTo(m.position)/8))
   m.rotation.y=staticMesh?(info.yaw||0):t*1.6
  }
 }

 function dispose(){
  for(const m of items.values())m.removeFromParent()
  tricks.dispose()
  items.clear();root.removeFromParent()
  for(const item of woodwork.values())item.traverse(m=>{
   if(m.isMesh&&!m.geometry.userData.shared)m.geometry.dispose()
  })
  woodwork.clear()
  for(const g of [geoDiamond,geoBar,geoDot,geoSpot,geoParcel,geoStrap])g.dispose()
  for(const m of [matOffer,matStep,matSpot,matParcel,matStrap])m.dispose()
 }

 return {update,dispose,get count(){return items.size}}
}
