import {meetOddities} from '../server/wonders.js'
import {planWonders,dairy,inDays,ledgerBook,available} from '../shared/wonders.js'
import {lakeDay,yearDays,yearStartFor} from '../shared/season.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {planPlace,seatSite,personAt} from '../shared/settle/kit.js'
import {siteById,markAt,reachMark} from '../shared/sites.js'
import {loadAtlas} from '../server/atlas.js'
import {afloat} from './walks.js'
import {siteAction} from '../server/places.js'
import {moving} from '../src/wonders/motion.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {listenForEcho,knockFirst,crossLine} from '../server/wonders.js'

function visit(t,custom,doings=[],opts={}){
 const s=planPlace({id:'test-wonder',x:400,z:60,yaw:.3,size:'stop',props:[{type:'sign',custom,x:0,z:0}],doings,...opts})
 planWonders(s)
 seatSite(s,()=>11)
 siteById.set(s.id,s)
 t.after(()=>siteById.delete(s.id))
 const events=[],world={active:new Map(),w:{time:520,province:{sites:{state:{},found:{},open:{}}}},cool:new Map(),emit:e=>events.push(e),msg:line=>events.push({line})}
 const stand=id=>markAt(s,s.marks.find(m=>m.id==='do.'+id),world.w.time,world.w)
 const guest=(id,mark)=>({id,hp:100,tales:[],heard:[],travel:stand(mark)})
 const use=(p,id)=>{
  world.w.time++
  siteAction(world,p,{site:s.id,mark:'do.'+id})
  return events.at(-1)
 }
 return {s,events,world,guest,use,stand}
}

test('One door knocks first. A traveller at another cannot answer for you.',t=>{
 const {s,events,world,guest,use}=visit(t,'doors')
 assert.equal(s.marks.length,23)
 const p=guest(1,'door-1'),friend=guest(2,'door-1')
 knockFirst(world,p,s)
 knockFirst(world,friend,s)
 assert.equal(events.length,1)
 use(p,'door-12')
 assert.equal(events.length,1)
 assert.equal(use(p,'door-1').line,'“Come in.”')
 assert.equal(use(p,'door-1').line,'“Mind the cat.”')
 assert.equal(use(friend,'door-1').line,'“Come in.”')
 assert.equal(world.w.province.sites.state['test-wonder.do.door-1'],3)
 assert.ok(events.every(e=>e.type==='site'&&!e.only))
})

test('The fish has a way in, an eye at standing height and a way back down',t=>{
 const {s,guest,use,stand}=visit(t,'pickerel')
 const p=guest(1,'measure')
 assert.match(use(p,'measure').line,/39 feet/)
 assert.match(use(p,'measure').line,/40 feet/)
 Object.assign(p.travel,stand('enter'))
 use(p,'enter')
 assert.equal(p.travel.y,12.8)
 assert.equal(p.travel.yaw,Math.PI/2-s.yaw)
 use(p,'leave')
 assert.equal(p.travel.y,11)
 const [deck,stair]=s.floors
 assert.equal(stair.y,deck.y)
 assert.equal(stair.to,0)
 assert.ok(stair.z-stair.d/2<=deck.z+deck.d/2)
 assert.ok(Math.hypot(p.travel.x-s.x,p.travel.z-s.z)>stair.z+stair.d/2)
})

test('All eighty steps agree with their landings in a turned plan',t=>{
 const {s}=visit(t,'grand-stair')
 for(let i=0;i<5;i++){
  const ramp=s.floors[i*2],landing=s.floors[i*2+1]
  assert.equal(ramp.to,3*i)
  assert.equal(ramp.y,landing.y)
  assert.equal(landing.y,3*i+3)
  assert.equal(landing.z,i%2?3.85:-3.85)
 }
})

test('Refused donations cost nothing and do not advance the catalogue',t=>{
 const {guest,use}=visit(t,null,[{id:'boot',x:1,z:2,do:'donate',cost:{fish:1},short:'Bring a fish.',lines:'No. {all}.',flag:'donor'}])
 const p=guest(1,'boot')
 p.goods={fish:0}
 assert.equal(use(p,'boot').line,'Bring a fish.')
 assert.equal(p.wonders,undefined)
 p.goods.fish=1
 assert.equal(use(p,'boot').line,'No. 1.')
 assert.equal(p.goods.fish,0)
 assert.deepEqual(p.tales,['donor'])
})

test('The gorge answers with the last call from yesterday, including another traveller’s',t=>{
 const {world,guest,use}=visit(t,null,['High','Low'].map(id=>({id,x:0,z:0,do:'shout',words:id,lines:'Still.'})))
 const one=guest(1,'High'),two=guest(2,'Low')
 assert.equal(use(one,'High').line,'Still.')
 assert.equal(use(one,'Low').line,'Still.')
 world.w.time+=2400
 assert.equal(use(two,'High').line,'Low')
 assert.equal(use(one,'High').line,'Low')
 world.w.time+=4800
 assert.equal(use(one,'High').line,'Still.')
})

test('Dancers, riders and sliders agree with a spectator and return to their feet',t=>{
 for(const [model,id] of [['ballroom','dance'],['carousel','ride'],['ice-hill','slide']]){
  const {guest,use,world,events}=visit(t,model)
  const p=guest(1,id)
  if(id==='dance'){
   use(p,id)
   assert.equal(events.length,0)
   world.w.time=1400;use(p,id)
   assert.equal(events.length,0)
   world.w.time=1650
  }
  use(p,id)
  const {start,until}=p.doing.track
  const there=moving(p,start+1.2)
  assert.deepEqual(there,moving(structuredClone(p),start+1.2))
  assert.notEqual(there.z,p.travel.z)
  assert.equal(moving(p,until).z,p.travel.z)
  world.active=new Map([[p.id,p]])
  world.w.time=until
  tickDoing(world)
  assert.equal(p.doing,undefined)
 }
})

test('A crossing needs a skiff and the far bank before credit',t=>{
 const {guest,use,world,events}=visit(t,null,[{id:'cow',do:'tow',x:0,z:1,to:{x:0,z:26},flag:'home',finish:'She walks up the bank.'}])
 const p=guest(1,'cow')
 assert.equal(use(p,'cow').line,'Bring a rowboat.')
 p.travel.row='skiff'
 use(p,'cow')
 crossLine(world,p,()=>{})
 assert.deepEqual(p.tales,[])
 Object.assign(p.travel,{x:p.course.x,z:p.course.z})
 crossLine(world,p,()=>{})
 assert.equal(p.course,undefined)
 assert.equal(events.at(-1).line,'She walks up the bank.')
 assert.deepEqual(p.tales,['home'])
})

test('Two riders take different horses even on the same beat',t=>{
 const {guest,use,world}=visit(t,'carousel')
 const a=guest(1,'ride'),b=guest(2,'ride')
 world.active.set(a.id,a);world.active.set(b.id,b)
 use(a,'ride')
 world.w.time--
 use(b,'ride')
 assert.notEqual(a.doing.track.slot,b.doing.track.slot)
 const at=moving(a,world.w.time+3),next=moving(b,world.w.time+3)
 assert.ok(Math.hypot(at.x-next.x,at.z-next.z)>2)
})

test('A wild place preserves the meadow outside the paths and sight lines',()=>{
 const paths=[[2,3,4,7,1]]
 const s=planPlace({id:'flowers',wild:true,sight:[[0,35,8]],size:'stop',paths,props:[{type:'sign',custom:'doors',x:0,z:0}]})
 planWonders(s)
 assert.deepEqual(s.dirt,paths)
 assert.deepEqual(s.clear,[{x0:0,z0:35,x1:0,z1:0,r:4,sight:true}])
})

test('Night guests walk the same path home before dawn and before rain',()=>{
 const p={id:'visitor',nightOnly:true,day:[[20,[0,0],'looks about']]}
 const s=planPlace({id:'arrival',x:400,z:60,size:'stop',people:[p],paths:[[0,0,0,20,2]]})
 planWonders(s)
 const at=t=>personAt(s,p,t)
 assert.equal(at(800).hidden,true)
 assert.ok(at(1386).moving&&at(1386).z>10)
 assert.equal(at(1500).moving,false)
 assert.equal(at(2274).z,at(1386).z)
 assert.equal(at(2280).hidden,true)
 p.nightOnly='clear'
 assert.equal(at(1400).hidden,true)
 assert.equal(at(1650).hidden,false)
 const [a,b]=s._dry.spans.find(([a,b])=>a<1650&&b>1650)
 assert.equal(at(a+1).moving,true)
 assert.equal(at(b-1).moving,true)
})

test('One biscuit lifts the bar for the whole party',t=>{
 const {s,world,guest,use}=visit(t,'goose')
 const p=guest(1,'biscuit')
 p.goods={food:2}
 assert.equal(use(p,'biscuit').sound,'goose')
 assert.equal(world.w.province.sites.state[s.id+'.bar'],world.w.time)
 assert.equal(use(p,'biscuit').line,'The road is open.')
 assert.equal(p.goods.food,1)
})

const loop={on:'water',period:2400,waypoints:[[0,0],[220,0],[220,40]]}
test('A skiff ties alongside a moving library and casts off again',t=>{
 const {s,guest,use,world,stand}=visit(t,'lending-raft',[],loop)
 const p=guest(1,'board'),q=guest(2,'board'),book=world.w
 assert.ok(Math.hypot(p.travel.x-s.x,p.travel.z-s.z)>90)
 p.travel.row='skiff';q.travel.row='boat'
 use(p,'board')
 assert.equal(use(q,'board').line,'Somebody is aboard.')
 const at=stand('board')
 book.time+=8
 assert.deepEqual(stand('board'),at)
 assert.ok(Math.abs(moving(p,book.time).x-at.x)<.001)
 doingAction(world,p,{})
 book.time+=4
 assert.notEqual(stand('board').x,at.x)
 assert.deepEqual(s.drift(book.time,book),s.drift(book.time,structuredClone(book)))
})
test('A tow follows the stern, then lies at the landing',t=>{
 const {s,guest,use,world}=visit(t,'sleeper',[],loop)
 const p=guest(1,'tow'),w=world.w
 w.province.skiffs={dory:{x:486,z:120,yaw:0}}
 p.travel.row='dory'
 use(p,'tow')
 assert.equal(s.drift(w.time,w).z,126)
 Object.assign(p.travel,{x:s.x,z:s.z})
 Object.assign(w.province.skiffs.dory,{x:s.x,z:s.z})
 crossLine(world,p,()=>{})
 assert.equal(s.drift(w.time+55,w).z,s.z+6)
 assert.notEqual(s.drift(w.time+190,w).x,s.x)
})

test('A bystander hears the words after one full day without having to shout',t=>{
 const {s,world,events,guest}=visit(t,null,[{id:'east',do:'shout',words:'Hold the ferry!',x:1,z:1}])
 const first=guest(1,'east'),next=guest(2,'east')
 siteAction(world,first,{site:s.id,mark:'do.east',words:'uninvited words'})
 assert.deepEqual(world.w.province.sites.state[s.id+'.echo'],[{id:'do.east',at:520}])
 events.length=0
 world.w.time+=2399
 listenForEcho(world,next,s)
 assert.equal(events.length,0)
 world.w.time++
 listenForEcho(world,next,s)
 assert.equal(events[0].line,'Hold the ferry!')
 assert.equal(events[0].only,next.id)
 world.w.time+=10
 listenForEcho(world,next,s)
 assert.equal(events.length,1)
 listenForEcho(world,first,s)
 assert.equal(events.length,2)
})

test('Guests cross the floor for their later calls, even after midnight',()=>{
 const p={id:'caller',nightOnly:true,arrive:[0,20],day:[[20,[0,0]],[23,[0,6]],[2,[0,12]]]}
 const s=planPlace({id:'calls',x:400,z:60,size:'stop',people:[p],paths:[[0,0,0,20,2]]})
 planWonders(s)
 const at=t=>personAt(s,p,t)
 assert.equal(at(1550).z,0)
 assert.ok(at(1682).moving&&at(1682).z>0&&at(1682).z<6)
 assert.equal(at(1820).z,6)
 assert.equal(at(2100).z,12)
 assert.ok(at(2278).moving&&at(2278).z>12)
})

import {oddThings} from '../shared/wonders.js'
import {roll,stakeRate} from '../src/wonders/voices.js'
import {cover} from '../src/wonders/sound.js'

test('Even two rolls together leave the town bell the loudest sound',()=>{
 const voices=new Set([...oddThings.values()].map(o=>o.voice).concat('solo','camp'))
 for(const key of voices){
  const pcm=roll(key)
  let peak=0,power=0
  for(const x of pcm){peak=Math.max(peak,Math.abs(x));power+=x*x}
  assert.ok(peak>.01&&2*peak<.21,key)
  assert.ok(2*Math.sqrt(power/pcm.length)<.022,key)
 }
})
test('A wood muffles a bell across it, but not above it or across open water',()=>{
 const chart={fast:()=>3,country:{forest:()=>({shut:.9,tall:14})}}
 const a={x:0,z:0,y:4},b={x:200,z:0,y:4}
 assert.equal(cover(chart,a,b,200),1)
 assert.equal(cover(chart,{...a,y:30},{...b,y:30},200),0)
 chart.fast=()=>-3
 assert.equal(cover(chart,a,b,200),0)
})

test('Every place adrift keeps to deep water, and a rower alongside reaches all of it',()=>{
 const atlas=loadAtlas()
 assert.ok(afloat.length)
 for(const s of afloat){
  const book={province:{sites:{state:{}}}},period=s.settle.period||2400
  for(let t=0;t<period;t+=5){
   const at=s.drift(t,book)
   for(let a=0;a<8;a++){
    const x=at.x+Math.sin(a*Math.PI/4)*7,z=at.z+Math.cos(a*Math.PI/4)*7
    assert.ok(atlas.height(x,z)<-1.2,`${s.id} runs aground after ${t} s`)
   }
  }
  assert.ok(s.marks.length,s.id)
  for(let t=0;t<period;t+=60){
   const at=s.drift(t,book)
   for(const m of s.marks){
    // A skiff lies about four metres from the middle of what it calls on.
    const near=Array.from({length:24},(_,a)=>({x:at.x+Math.sin(a*Math.PI/12)*4,z:at.z+Math.cos(a*Math.PI/12)*4,y:0}))
    assert.ok(near.some(q=>reachMark(q,s,m,undefined,t,book)),s.id+'.'+m.id+' is out of reach from a boat')
   }
  }
 }
})

test('The farthest tow has clear water all the way to the steps on shore',()=>{
 const a=loadAtlas(),s=siteById.get('mr-amory'),j=s.landing
 s.seat?.()
 assert.ok(a.height(s.x+j.x,s.z+j.z)>0)
 assert.ok(Math.abs(j._y+s.y-.45)<.1)
 for(let t=0;t<s.settle.period;t+=30){
  const p=s.drift(t),d=Math.hypot(p.x-s.x,p.z-s.z)
  assert.ok(d<900)
  for(let k=0;k<d;k+=5)assert.ok(a.height(p.x+(s.x-p.x)*k/d,p.z+(s.z-p.z)*k/d)<-1.2)
 }
})

test('The tuning card and the horn agree with what a rower hears',()=>{
 const notes=siteById.get('singing-bar').marks.filter(m=>m.doing?.order).map(m=>Math.round(222*stakeRate(m.doing.note)))
 assert.deepEqual(notes,[147,220,294])
 assert.equal(siteById.get('foghorn-point').marks.find(m=>m.doing?.id==='crank-horn').doing.sound,'foghorn')
})

test('Two visitors see the same dive or flight',()=>{
 for(const id of ['heron-island','the-beaver-pond','beaver-dusk','beaver-pond']){
  const w={time:1200,province:{sites:{state:{},open:{}}}},p={travel:{},oddDays:[]}
  const s=siteById.get(id),q=markAt(s,s.settle.wildlife)
  meetOddities(p,w,q,s)
  w.time+=3
  meetOddities({...p,oddDays:[]},w,q,s)
  assert.equal(w.province.sites.state[id+'.stir'],1200)
 }
})

test('Daisy is in deep water at both sixes, facing home at the second',()=>{
 const a=loadAtlas(),s=siteById.get('six-oclock-cow')
 for(const [t,sign] of [[2380,1],[1180,-1]]){
  const at=dairy(t,300),p=markAt(s,at)
  assert.ok(a.height(p.x,p.z)<-1)
  assert.equal(Math.sign(dairy(t+1,301).z-at.z),sign)
 }
})

test('The ironwork and the stump organ take their time from the lake',t=>{
 const keys=['pump','ring-reef','trim-wick','spin-vane','clang-firebox','pull-mudhen','pipe-low','pipe-mid','pipe-high','pipe-top',
  'crank-reels','pump-churn','dip-wick']
 const {use,guest,world,s}=visit(t,null,keys.map(id=>({id,do:id==='ring-reef'?'ring':id==='trim-wick'?'light':'turn',x:0,z:1})))
 for(const id of keys){
  use(guest(1,id),id)
  assert.equal(world.w.province.sites.state[s.id+'.'+id+'.at'],world.w.time)
 }
})

function worldOnDay(day,hour=12,year=0){
 const y0=yearStartFor(0,1,1)
 const time=y0+(year*yearDays+day)*lakeDay+hour*100
 return {time,yearStart:y0,province:{sites:{state:{},found:{},open:{}}}}
}

test('Calendar gate days:[start,end] handles inclusive ranges and wraps round the 144-day new year',()=>{
 const at=(d,h=12)=>worldOnDay(d,h)
 // Normal spring range [26,33]
 assert.equal(inDays([26,33],at(25,23)),false)
 assert.equal(inDays([26,33],at(26,0)),true)
 assert.equal(inDays([26,33],at(29,12)),true)
 assert.equal(inDays([26,33],at(33,23)),true)
 assert.equal(inDays([26,33],at(34,0)),false)
 // Year-wrapping winter range [138,4]
 assert.equal(inDays([138,4],at(137,23)),false)
 assert.equal(inDays([138,4],at(138,0)),true)
 assert.equal(inDays([138,4],at(143,23)),true)
 assert.equal(inDays([138,4],at(0,0)),true)
 assert.equal(inDays([138,4],at(4,23)),true)
 assert.equal(inDays([138,4],at(5,0)),false)
 // Complementary home window [34,25] never overlaps [26,33]
 for(let d=0;d<yearDays;d++){
  assert.notEqual(inDays([26,33],at(d)),inDays([34,25],at(d)),'day '+d)
  assert.notEqual(inDays([112,119],at(d)),inDays([120,111],at(d)),'day '+d)
 }
 // Same calendar window repeats every 144 lake days
 assert.equal(inDays([26,33],worldOnDay(28,12,1)),true)
 assert.equal(inDays([112,119],worldOnDay(115,12,2)),true)
})

test('Seasonal neighbours walk over from nearby places and seasonal doings gate cleanly',()=>{
 const sc=siteById.get('sugar-camp'),ps=siteById.get('pine-shanty'),vm=siteById.get('verret-mill')
 const gi=siteById.get('goose-island-landing'),ifish=siteById.get('ice-fishers-island')
 const clear={rain:0,storm:0}
 const march=worldOnDay(28,12),july=worldOnDay(72,12),oct=worldOnDay(115,12)

 // March Sugar-Boil: Alphonse & Réjean visit sugar-camp and are absent from home.
 assert.equal(personAt(sc,sc.settle.people.find(p=>p.id==='alphonse'),march.time,clear,march).hidden,false)
 assert.equal(personAt(sc,sc.settle.people.find(p=>p.id==='rejean'),march.time,clear,march).hidden,false)
 assert.equal(personAt(ps,ps.settle.people.find(p=>p.id==='alphonse'),march.time,clear,march).hidden,true)
 assert.equal(personAt(vm,vm.settle.people.find(p=>p.id==='rejean'),march.time,clear,march).hidden,true)
 // Out of season (July): back home, absent from sugar-camp.
 assert.equal(personAt(sc,sc.settle.people.find(p=>p.id==='alphonse'),july.time,clear,july).hidden,true)
 assert.equal(personAt(ps,ps.settle.people.find(p=>p.id==='alphonse'),july.time,clear,july).hidden,false)
 assert.equal(personAt(vm,vm.settle.people.find(p=>p.id==='rejean'),july.time,clear,july).hidden,false)

 // October Goose Watch: Tobias & Petrus visit goose-island-landing and are absent from west camp.
 assert.equal(personAt(gi,gi.settle.people.find(p=>p.id==='tobias'),oct.time,clear,oct).hidden,false)
 assert.equal(personAt(gi,gi.settle.people.find(p=>p.id==='petrus'),oct.time,clear,oct).hidden,false)
 assert.equal(personAt(ifish,ifish.settle.people.find(p=>p.id==='tobias'),oct.time,clear,oct).hidden,true)
 assert.equal(personAt(ifish,ifish.settle.people.find(p=>p.id==='petrus'),oct.time,clear,oct).hidden,true)
 // Out of season (July): back at west camp, absent from landing.
 assert.equal(personAt(gi,gi.settle.people.find(p=>p.id==='tobias'),july.time,clear,july).hidden,true)
 assert.equal(personAt(ifish,ifish.settle.people.find(p=>p.id==='tobias'),july.time,clear,july).hidden,false)

 // Seasonal doings open only in their window, while ledgers remain readable year-round.
 const taffy=sc.marks.find(m=>m.id==='do.pour-taffy'),boilBook=sc.marks.find(m=>m.id==='do.boil-book')
 const glass=gi.marks.find(m=>m.id==='do.count-geese'),gooseTally=gi.marks.find(m=>m.id==='do.goose-tally')
 assert.equal(available(taffy.doing,sc,march),true)
 assert.equal(available(taffy.doing,sc,july),false)
 assert.equal(available(boilBook.doing,sc,july),true)
 assert.equal(available(glass.doing,gi,oct),true)
 assert.equal(available(glass.doing,gi,july),false)
 assert.equal(available(gooseTally.doing,gi,july),true)
})

import {gooseFlight,SEASONAL_BOOKS,pickWinner} from '../shared/wonders.js'
test('Deterministic gooseFlight matches target, stays in 9-35 birds, 35-70 m altitude, 40-70 s gaps, and breaks ties by first chalked',()=>{
 assert.equal(SEASONAL_BOOKS.goose.presets,undefined)
 assert.equal(SEASONAL_BOOKS.goose.start,50)
 for(let yr=-5;yr<25;yr++){
  const a=gooseFlight(yr),b=gooseFlight(yr)
  assert.deepEqual(a,b)
  assert.equal(a.skeins.length,5)
  assert.equal(SEASONAL_BOOKS.goose.target(yr),a.total)
  let sum=0
  for(const k of a.skeins){
   assert.ok(k.count>=9&&k.count<=35,'count in 9..35: '+k.count)
   assert.ok(k.altitude>=35&&k.altitude<=70,'altitude in 35..70: '+k.altitude)
   assert.ok(k.gap>=40&&k.gap<=70,'gap in 40..70: '+k.gap)
   sum+=k.count
  }
  assert.equal(sum,a.total)
 }
 // Tie-breaker: equal distance from target goes to whoever chalked first, and Gazette prints how far off everybody was.
 const wOct=worldOnDay(115,12,0),gi=siteById.get('goose-island-landing')
 const target=gooseFlight(0).total
 const events=[]
 const world={active:new Map(),w:wOct,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})}
 const stand=markAt(gi,gi.marks.find(m=>m.id==='do.goose-tally'),wOct.time,wOct)
 const guest=(id,name)=>({id,name,hp:100,tales:[],heard:[],travel:stand})
 siteAction(world,guest('a','Alice'),{site:gi.id,mark:'do.goose-tally',count:target-2})
 wOct.time+=10
 siteAction(world,guest('b','Bob'),{site:gi.id,mark:'do.goose-tally',count:target+2})
 wOct.time+=10
 siteAction(world,guest('c','Claire'),{site:gi.id,mark:'do.goose-tally',count:target-11})
 const book=ledgerBook('goose',wOct)
 assert.equal(book.winner.name,'Alice')
 assert.equal(book.winner.off,2)
 const winTie=pickWinner('goose',[{name:'First',count:target+4},{name:'Second',count:target-4}],0)
 assert.equal(winTie.name,'First')
 const wAfter={...worldOnDay(120,12,0),province:wOct.province}
 const after=ledgerBook('goose',wAfter)
 assert.equal(after.open,false)
 assert.equal(after.winner.name,'Alice')
 assert.deepEqual(after.entries.map(e=>e.name),['Alice','Bob','Claire'])
})
