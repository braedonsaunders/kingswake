import {planWonders,dairy,inDays,ledgerBook,available,boxLot,boxAuction,iceSing,BOX_LOT_DT,ICE_SING_PERIOD} from '../shared/wonders.js'
import {lakeDay,yearDays,yearStartFor} from '../shared/season.js'
import {gazette} from '../shared/gazette.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {planPlace,seatSite,personAt} from '../shared/settle/kit.js'
import {sites,siteById,markAt,reachMark} from '../shared/sites.js'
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

import {companyAt,canHelpCompany} from '../shared/wayfarers.js'
import {helpCompany} from '../server/wonders.js'
import {reserveAt} from '../shared/reserves.js'

function encounter(id,time){
 const w={time,province:{sites:{state:{}}}},p={id:1,travel:companyAt(id,w)},heard=[]
 const world={w,active:new Map([[1,p],[2,{id:2,travel:p.travel}]]),msg:(line,sound,to)=>heard.push(to)}
 return {w,world,p,heard}
}
test('The five wagons keep a different pitch each night, clear of reserves and bridges',()=>{
 let prev
 for(let i=0;i<=12;i++){
  const c=companyAt('circus',{time:1200+2400*i})
  assert.equal(c.v,0)
  if(prev)assert.ok(Math.hypot(c.x-prev.x,c.z-prev.z)>700)
  for(const j of [-2,-1,0,1,2]){
   const p=c.part(j)
   assert.ok(!p.bridge&&!reserveAt(p.x,p.z))
  }
  prev=c
 }
 const {w,world,p,heard}=encounter('circus',1200)
 helpCompany(world,p,'circus')
 helpCompany(world,p,'circus')
 assert.deepEqual(heard,[1,2])
 w.time+=5
 assert.equal(companyAt('circus',w).act,5)
})
test('A roller adds six metres to the shared journey without a jump',()=>{
 const {w,world,p,heard}=encounter('house',500)
 helpCompany(world,p,'circus')
 helpCompany(world,p,'constructor')
 assert.equal(heard.length,0)
 helpCompany(world,p,'house')
 assert.equal(companyAt('house',w).phase,p.travel.phase)
 assert.equal(canHelpCompany(p.travel,companyAt('house',w)),false)
 w.time+=2400
 assert.equal(companyAt('house',w).phase-companyAt('house',{time:w.time}).phase,6)
})

test('The concert visits every harbour and makes room for a solo',()=>{
 const ports=new Set()
 for(let i=0;i<19;i++){
  const {w,world,p,heard}=encounter('band',1300+i*2400)
  const c=p.travel
  assert.equal(c.playing,true)
  assert.ok(!reserveAt(c.x,c.z))
  for(const k of ['aboard','gang','deck','swim'])assert.equal(canHelpCompany({...c,[k]:true},c),false)
  ports.add(c.port)
  helpCompany(world,p,'band')
  assert.equal(companyAt('band',w).solo,true)
  assert.deepEqual(heard,[1,2])
 }
 assert.equal(ports.size,18)
})
test('A willow branch clears the road and a call puts the mule ahead',()=>{
 const {w,world,p}=encounter('moose',140)
 assert.equal(p.travel.wait,true)
 helpCompany(world,p,'moose')
 w.time+=4
 const q=companyAt('moose',w)
 assert.ok(!q.wait&&Math.hypot(q.x-p.travel.x,q.z-p.travel.z)>2.5)
 const race=encounter('race',535)
 helpCompany(race.world,race.p,'race')
 race.w.time+=4
 assert.ok(companyAt('race',race.w).lead>6)
})
test('The letter carrier takes the same turn for everybody',()=>{
 const {world,w,p}=encounter('postman',535)
 helpCompany(world,p,'postman')
 const turn=companyAt('postman',w)
 assert.equal(turn.phase,p.travel.phase)
 assert.equal(turn.x,p.travel.x)
 assert.equal(turn.z,p.travel.z)
 assert.equal(turn.dir,-p.travel.dir)
 w.time+=6
 assert.ok(companyAt('postman',w).phase<turn.phase)
})
test('Going round again never sends a wagon or a racer across country',()=>{
 for(const id of ['circus','race']){
  let prev=companyAt(id,{time:0})
  for(let t=1;t<=33000;t++){
   const q=companyAt(id,{time:t})
   assert.ok(Math.hypot(q.x-prev.x,q.z-prev.z)<9)
   if(reserveAt(q.x,q.z))assert.equal(canHelpCompany(q,q),false)
   prev=q
  }
 }
})

import {start,tickTraffic} from '../server/wayfarers.js'
import {roadLines} from '../shared/roads.js'
test('A driver waits at the moose and goes on when she steps away',()=>{
 const {w,world,p}=encounter('moose',140),here=p.travel
 const car=start({id:-42,kind:'car',role:'proud',road:64,length:roadLines[64].length_-42,speed:4,phase:here.at-21-10},0)
 world.traffic=new Map([[car.j.id,car]])
 world.beats=1
 world.active.delete(2)
 p.travel={x:here.x+5,y:here.y,z:here.z}
 const run=n=>{for(let i=0;i<n;i++){w.time+=.1;tickTraffic(world)}}
 run(40)
 assert.equal(car.v.v,0)
 assert.ok(car.v.at<here.at)
 helpCompany(world,p,'moose')
 run(70)
 assert.ok(car.v.at>here.at)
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

import {meetOddities} from '../server/wonders.js'
import {oddPage,found} from '../src/wonders/book.js'
import {lore} from '../shared/talk.js'

test('The first meeting keeps its own date, and a story leaves the line blank',()=>{
 const {w,p}=encounter('circus',1200)
 const site=siteById.get('nightglass')
 p.heard=[site.id]
 const blank=oddPage(p,w)
 assert.equal(blank.replace(/<[^>]*>|&nbsp;/g,''),'')
 assert.ok(!found(p,site))
 p.flight=true
 assert.equal(meetOddities(p,w,p.travel),false)
 delete p.flight
 assert.ok(meetOddities(p,w,p.travel))
 assert.deepEqual(lore(p).oddDays,[['road.circus',1200]])
 w.time+=7
 assert.equal(meetOddities(p,w,p.travel),false)
 assert.ok(meetOddities(p,w,site,site))
 assert.ok(found(p,site))
 w.time+=2400
 const page=oddPage(p,w)
 assert.ok(page.includes(oddThings.get('road.circus').line))
 assert.ok(page.includes('1 July'))
 assert.ok(page.includes('see/s.nightglass'))
 assert.ok(!page.includes('see/s.road.'))
 assert.ok(!page.includes('2 July'))
 assert.ok(!page.includes(oddThings.get('road.house').line))
})
test('An earlier visit has no invented date and an old rumour has no mark',()=>{
 const p={sights:['nightglass'],heard:['camp']}
 assert.ok(oddPage(p,{time:100}).includes('Earlier'))
 assert.ok(!found(p,siteById.get('camp')))
 assert.ok(found(p,siteById.get('nightglass')))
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
  const {w,p}=encounter('circus',1200)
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

test('Shared Boil-Book and Goose Tally record fixed choices, reject free text and off-season writes, and announce winners in the Gazette',()=>{
 const sc=siteById.get('sugar-camp'),gi=siteById.get('goose-island-landing')
 const events=[]
 const makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})

 // 1. Lying Sugar-Boil (days 26-33)
 const w=worldOnDay(28,12,0),world=makeWorld(w)
 const p1=guest('p1','Clara',sc,'boil-book',w),p2=guest('p2','Bram',sc,'boil-book',w)
 // Reject free text or out-of-range boast indices
 siteAction(world,p1,{site:sc.id,mark:'do.boil-book',pick:'a million gallons'})
 siteAction(world,p1,{site:sc.id,mark:'do.boil-book',pick:99})
 assert.equal(ledgerBook('boil',w).entries.length,0)
 // Valid picks from the short list
 w.time+=2;siteAction(world,p1,{site:sc.id,mark:'do.boil-book',pick:1})
 siteAction(world,p2,{site:sc.id,mark:'do.boil-book',pick:4})
 const b1=ledgerBook('boil',w)
 assert.equal(b1.entries.length,2)
 assert.equal(b1.winner.name,'Bram')
 assert.equal(b1.winner.score,93)
 // Gazette: 2 days before (day 24), during (day 28), and winner line afterwards (day 34)
 const gp={name:'Clara',tales:[],stats:{}}
 const gBefore=gazette('north-bay',gp,worldOnDay(24,12,0))
 assert.ok(gBefore.adverts.some(a=>a.includes('Charron’s Sugar-Boil opens in two days')))
 const gDuring=gazette('north-bay',gp,w)
 assert.ok(gDuring.adverts.some(a=>a.includes('Charron’s Sugar-Boil is firing')))
 const wAfterBoil={...worldOnDay(34,12,0),province:w.province}
 const gAfter=gazette('north-bay',gp,wAfterBoil)
 assert.ok(gAfter.adverts.some(a=>a.includes('Bram')&&a.includes('93 gallons')))
 // Off-season write is rejected, while last season's entries remain readable
 const offWorld=makeWorld(wAfterBoil)
 siteAction(offWorld,guest('p3','Late',sc,'boil-book',wAfterBoil),{site:sc.id,mark:'do.boil-book',pick:5})
 assert.equal(ledgerBook('boil',wAfterBoil).entries.length,2)
 // Next year rolls over and preserves Bram as lastWinner
 const wNextYear={...worldOnDay(28,12,1),province:w.province}
 assert.equal(ledgerBook('boil',wNextYear).lastWinner.name,'Bram')
 assert.equal(ledgerBook('boil',wNextYear).entries.length,0)

 // 2. Lost-Count Goose Watch (days 112-119)
 const wOct={...worldOnDay(115,12,0),province:w.province},octWorld=makeWorld(wOct)
 const g1=guest('p1','Clara',gi,'goose-tally',wOct),g2=guest('p2','Bram',gi,'goose-tally',wOct)
 // Reject non-integer / out-of-range counts
 siteAction(octWorld,g1,{site:gi.id,mark:'do.goose-tally',count:'seventy'})
 siteAction(octWorld,g1,{site:gi.id,mark:'do.goose-tally',count:0})
 siteAction(octWorld,g1,{site:gi.id,mark:'do.goose-tally',count:1000})
 assert.equal(ledgerBook('goose',wOct).entries.length,0)
 // Valid counts
 const target=ledgerBook('goose',wOct).target
 wOct.time+=2;siteAction(octWorld,g1,{site:gi.id,mark:'do.goose-tally',count:target})
 siteAction(octWorld,g2,{site:gi.id,mark:'do.goose-tally',count:target+25})
 const gb=ledgerBook('goose',wOct)
 assert.equal(gb.entries.length,2)
 assert.equal(gb.winner.name,'Clara')
 assert.equal(gb.winner.count,target)
 // Gazette: 2 days before (day 110) and winner line afterwards (day 120)
 const gGooseBefore=gazette('north-bay',gp,worldOnDay(110,12,0))
 assert.ok(gGooseBefore.adverts.some(a=>a.includes('autumn Goose Watch begins in two days')))
 const wAfterGoose={...worldOnDay(120,12,0),province:w.province}
 const gGooseAfter=gazette('north-bay',gp,wAfterGoose)
 assert.ok(gGooseAfter.adverts.some(a=>a.includes('Clara')&&a.includes(target+' geese')))
})


import {gooseFlight,smeltWave,smeltCatch,ICE_SLOT_DT,iceSlot,iceChannel,iceCatch,berryFlush,berryPick,SEASONAL_BOOKS,pickWinner} from '../shared/wonders.js'
import {yearTalk,yearBuilt,yearLine,greet,greetings,lines as strangerLines} from '../shared/strangers.js'
import {script as audioScript} from '../tools/audio/script.mjs'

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
 const gAfter=gazette('north-bay',{name:'Alice',tales:[],stats:{}},wAfter)
 const res=gAfter.adverts.find(a=>a.includes('Goose Watch Result:'))
 assert.ok(res,'Gazette prints Goose Watch Result')
 assert.ok(res.includes(target+' geese'),'Gazette prints true flight total')
 assert.ok(res.includes('Alice')&&res.includes('off by 2'),'Gazette prints winner miss')
 assert.ok(res.includes('Bob')&&res.includes('chalked later'),'Gazette notes tie-break')
 assert.ok(res.includes('Claire')&&res.includes('off by 11'),'Gazette prints runner-up miss')
})

test('All eight approved townsperson seasonal lines gate to three days before through end in the two nearest towns and appear in audio script',()=>{
 assert.equal(yearTalk.length,8)
 // Whoever is talked about can be visited: some place on the lake keeps the same days.
 const kept=sites.flatMap(x=>(x.marks||[]).map(m=>m.doing?.days).filter(Boolean)).map(String)
 for(const e of yearTalk)if(yearBuilt.has(e.id))assert.ok(kept.includes(String(e.days)),e.id+' is announced but nowhere to be found')
 assert.equal(strangerLines.year.length,8)
 for(const e of yearTalk){
  assert.equal(e.towns.length,2)
  assert.ok(!e.text.includes('—'),'no em dashes in seasonal spoken lines')
 }
 // Verify the two approved wording revisions (#6 cider pressing, #7 shorter Goose Watch).
 assert.ok(yearTalk[5].text.includes('big press at McLennan')&&yearTalk[5].text.includes('before the wasps do'))
 assert.equal(yearTalk[6].text,'Tobias Lindholm is out on Goose Island counting them again. Petrus says he has missed twelve already.')

 // Check 3-days-before through end window and town gating for every event.
 for(const [idx,e] of yearTalk.entries()){
  const [a,b]=e.days
  const wrap=d=>((d%yearDays)+yearDays)%yearDays
  const [t1,t2]=e.towns
  const far=t1==='west'?'crown':'west'
  // 4 days before: silent
  assert.equal(yearLine(t1,worldOnDay(wrap(a-4),12,0)),-1,e.id+' day a-4')
  // 3 days before, start day, end day: active in both nearest towns, silent in distant town
  for(const d of [wrap(a-3),a,b]){
   assert.equal(yearLine(t1,worldOnDay(d,12,0)),yearBuilt.has(e.id)?idx:-1,e.id+' t1 day '+d)
   assert.equal(yearLine(t2,worldOnDay(d,12,0)),yearBuilt.has(e.id)?idx:-1,e.id+' t2 day '+d)
   assert.equal(yearLine(far,worldOnDay(d,12,0)),-1,e.id+' far day '+d)
  }
  // 1 day after end: silent
  assert.equal(yearLine(t1,worldOnDay(wrap(b+1),12,0)),-1,e.id+' day b+1')
 }

 // greet() surfaces ONLY the active event line in an eligible town, never another event's line.
 const told=new Set()
 const said=greet({town:'tarn',year:6,part:'day',deeds:[]},.2,told)
 assert.equal(said.heap,'year')
 assert.equal(said.text,yearTalk[6].text)
 // Outside seasonal window (year:-1), greet() never returns any year line.
 for(let i=0;i<12;i++){
  const res=greet({town:'tarn',year:-1,part:'day',deeds:[]},i/12,new Set())
  assert.notEqual(res.heap,'year')
 }

 // All 8 lines appear cleanly in greetings() and tools/audio/script.mjs.
 const gLines=greetings().filter(g=>g.id.startsWith('year-'))
 assert.equal(new Set(gLines.map(g=>g.id)).size,8)
 const sLines=audioScript().filter(l=>l.id.includes('.year-'))
 assert.equal(sLines.length,16)
})


test('Night Smelt Dip (pike-rapids-mill, days 46-53) runs deterministic river waves, records best dip, moves neighbours, and prints Gazette notices',()=>{
 const pm=siteById.get('pike-rapids-mill'),hc=siteById.get('herb-root-camp')
 assert.ok(pm&&hc)

 // Find a peak run time and a thin trough time within the 13.5 s river cycle.
 let peakT=0,thinT=0
 for(let t=0;t<14;t+=.1){
  const w=smeltWave(t)
  if(w.density>=.95&&!peakT)peakT=t
  if(w.density<.05&&!thinT)thinT=t
 }
 const hi=smeltCatch(peakT),lo=smeltCatch(thinT)
 assert.equal(hi.tier,'run')
 assert.ok(hi.count>=19&&hi.count<=31,'peak run catch should be 19-31, got '+hi.count)
 assert.equal(lo.tier,'thin')
 assert.ok(lo.count>=1&&lo.count<=5,'trough catch should be 1-5, got '+lo.count)

 // Neighbours Marta Lind & Yves Gagnon walk over from herb-root-camp during days 46-53.
 const april=worldOnDay(48,20,0),july=worldOnDay(72,12,0),clear={rain:0}
 assert.equal(personAt(pm,pm.settle.people.find(p=>p.id==='marta'),april.time,clear,april).hidden,false)
 assert.equal(personAt(pm,pm.settle.people.find(p=>p.id==='yves'),april.time,clear,april).hidden,false)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='marta'),april.time,clear,april).hidden,true)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='yves'),april.time,clear,april).hidden,true)
 // Out of season (July): back home at herb-root-camp, absent from pike-rapids-mill.
 assert.equal(personAt(pm,pm.settle.people.find(p=>p.id==='marta'),july.time,clear,july).hidden,true)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='marta'),july.time,clear,july).hidden,false)

 // Live dipping records best single haul and rejects manual ledger writes or off-season dips.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(48,20,0),world=makeWorld(w)
 // Align w.time to a thin trough first, then a peak run.
 w.time=Math.floor(w.time/13.5)*13.5+13.0
 const p1=guest('p1','Rowan',pm,'dip-smelt',w),p2=guest('p2','Clara',pm,'dip-smelt',w)
 siteAction(world,p1,{site:pm.id,mark:'do.dip-smelt'})
 const firstDip=ledgerBook('smelt',w).entries.find(e=>e.id==='p1')
 assert.ok(firstDip&&firstDip.count<=5)
 // Cooldown blocks immediate re-dip.
 siteAction(world,p1,{site:pm.id,mark:'do.dip-smelt'})
 assert.equal(ledgerBook('smelt',w).entries.find(e=>e.id==='p1').dips,1)
 // Move to peak run (>2.8 s later): p1 improves their best haul; p2 dips thin.
 const nextCyc=Math.floor(w.time/13.5)*13.5+13.5;w.time=nextCyc+smeltWave(nextCyc).peak
 siteAction(world,p1,{site:pm.id,mark:'do.dip-smelt'})
 const bestDip=ledgerBook('smelt',w).entries.find(e=>e.id==='p1')
 assert.ok(bestDip.count>=19,'best haul updated on peak dip')
 assert.equal(bestDip.dips,2)
 // Manual write to read-only smelt board is rejected.
 const pBoard=guest('p3','Cheat',pm,'smelt-board',w)
 siteAction(world,pBoard,{site:pm.id,mark:'do.smelt-board',count:99})
 assert.equal(ledgerBook('smelt',w).entries.length,1)
 // Off-season dip is rejected.
 const wOff={...worldOnDay(72,12,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p2','Clara',pm,'dip-smelt',wOff),{site:pm.id,mark:'do.dip-smelt'})
 assert.equal(ledgerBook('smelt',wOff).entries.length,1)
 // Gazette: 2 days before (day 44), active (day 48), winner after (day 54).
 const gp={name:'Rowan',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(44,12,0)).adverts.some(a=>a.includes('Pike Rapids Mill in two days')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('Silver smelt are running')))
 const wAfter={...worldOnDay(54,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('Rowan')&&a.includes(bestDip.count+' smelt')))
})

test('Three-Roof Cider Pressing (mclennan-clearing, days 98-105) turns shared screw-press, fills jugs every 4 heaves, moves neighbours, and prints Gazette notices',()=>{
 const mc=siteById.get('mclennan-clearing'),ga=siteById.get('grafted-apple-tree'),sm=siteById.get('split-cedar-maze')
 assert.ok(mc&&ga&&sm)

 // Neighbours Caleb Braddock (379 m) & Oswald Kettlewell walk over during days 98-105.
 const sept=worldOnDay(100,14,0),july=worldOnDay(72,12,0),clear={rain:0}
 assert.equal(personAt(mc,mc.settle.people.find(p=>p.id==='caleb'),sept.time,clear,sept).hidden,false)
 assert.equal(personAt(mc,mc.settle.people.find(p=>p.id==='oswald'),sept.time,clear,sept).hidden,false)
 assert.equal(personAt(ga,ga.settle.people.find(p=>p.id==='caleb'),sept.time,clear,sept).hidden,true)
 assert.equal(personAt(sm,sm.settle.people.find(p=>p.id==='oswald'),sept.time,clear,sept).hidden,true)
 // Out of season (July): back home at grafted-apple-tree & split-cedar-maze.
 assert.equal(personAt(mc,mc.settle.people.find(p=>p.id==='caleb'),july.time,clear,july).hidden,true)
 assert.equal(personAt(ga,ga.settle.people.find(p=>p.id==='caleb'),july.time,clear,july).hidden,false)
 assert.equal(personAt(sm,sm.settle.people.find(p=>p.id==='oswald'),july.time,clear,july).hidden,false)

 // Turning the oak press bar 4 times fills 1 jug and updates shared clearing tally.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(100,14,0),world=makeWorld(w)
 const p1=guest('p1','Rowan',mc,'turn-press',w),p2=guest('p2','Clara',mc,'turn-press',w)
 for(let i=0;i<3;i++){
  w.time+=2
  siteAction(world,p1,{site:mc.id,mark:'do.turn-press'})
 }
 assert.equal(w.province.sites.state['mclennan-clearing.press'].turns,3)
 assert.equal(ledgerBook('cider',w).entries.length,0,'jug fills on the 4th heave')
 w.time+=2
 siteAction(world,p1,{site:mc.id,mark:'do.turn-press'})
 assert.equal(w.province.sites.state['mclennan-clearing.press'].turns,0)
 assert.equal(ledgerBook('cider',w).entries.length,1)
 assert.equal(ledgerBook('cider',w).winner.name,'Rowan')
 assert.equal(ledgerBook('cider',w).winner.jugs,1)
 assert.equal(ledgerBook('cider',w).winner.totalJugs,1)
 // Second player finishes a second jug together with p1 (4 more heaves, p2 takes the 4th).
 for(let i=0;i<3;i++){w.time+=2;siteAction(world,p1,{site:mc.id,mark:'do.turn-press'})}
 w.time+=2;siteAction(world,p2,{site:mc.id,mark:'do.turn-press'})
 assert.equal(ledgerBook('cider',w).winner.totalJugs,2)
 // Off-season press is rejected.
 const wOff={...worldOnDay(72,12,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p3','Late',mc,'turn-press',wOff),{site:mc.id,mark:'do.turn-press'})
 assert.equal(ledgerBook('cider',wOff).entries.length,2)
 // Gazette: 2 days before (day 96), active (day 100), result after (day 106).
 const gp={name:'Rowan',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(96,12,0)).adverts.some(a=>a.includes('oak cider press in two days')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('big cider press is turning')))
 const wAfter={...worldOnDay(106,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('2 jugs')&&a.includes('Rowan')))
})


test('First Ice-Harvest Train (portage-landing, days 10-19) runs deterministic canal blocks, scores timed tongs heaves, moves neighbours, and prints Gazette notices',()=>{
 const pl=siteById.get('portage-landing'),tn=siteById.get('trout-lake-netters')
 assert.ok(pl&&tn)
 assert.ok(yearBuilt.has('ice'))

 // Find deterministic prime, clear, slush, and gap slots.
 let kPrime=null,kClear=null,kSlush=null,kGap=null
 for(let k=1;k<120;k++){
  const sl=iceSlot(k)
  if(sl.kind==='prime'&&kPrime===null)kPrime=k
  if(sl.kind==='clear'&&kClear===null)kClear=k
  if(sl.kind==='slush'&&kSlush===null)kSlush=k
  if(sl.kind==='gap'&&kGap===null)kGap=k
 }
 assert.ok(kPrime!==null&&kClear!==null&&kSlush!==null&&kGap!==null)
 const pHit=iceCatch(kPrime*ICE_SLOT_DT),cHit=iceCatch(kClear*ICE_SLOT_DT),sHit=iceCatch(kSlush*ICE_SLOT_DT),gHit=iceCatch(kGap*ICE_SLOT_DT)
 assert.equal(pHit.grade,'prime');assert.ok(pHit.lb>=310&&pHit.lb<=355)
 assert.equal(cHit.grade,'clear');assert.ok(cHit.lb>=185&&cHit.lb<=230)
 assert.equal(sHit.grade,'slush');assert.ok(sHit.lb>=55&&sHit.lb<=85)
 assert.equal(gHit.grade,'miss');assert.equal(gHit.lb,0)
 // Between two slots (offset > 1.25 m) splashes empty.
 const missHit=iceCatch((kPrime+.5)*ICE_SLOT_DT)
 assert.equal(missHit.grade,'miss');assert.equal(missHit.lb,0)
 // iceChannel includes the prime block centered at z=0 at its exact arrival time.
 const visible=iceChannel(kPrime*ICE_SLOT_DT)
 assert.ok(visible.some(b=>b.k===kPrime&&Math.abs(b.z)<.01&&b.kind==='prime'))

 // Neighbours Oskar Salo & Niilo Koski walk over from trout-lake-netters during days 10-19.
 const jan=worldOnDay(14,12,0),july=worldOnDay(72,12,0),clear={rain:0}
 assert.equal(personAt(pl,pl.settle.people.find(p=>p.id==='oskar'),jan.time,clear,jan).hidden,false)
 assert.equal(personAt(pl,pl.settle.people.find(p=>p.id==='niilo'),jan.time,clear,jan).hidden,false)
 assert.equal(personAt(tn,tn.settle.people.find(p=>p.id==='oskar'),jan.time,clear,jan).hidden,true)
 assert.equal(personAt(tn,tn.settle.people.find(p=>p.id==='niilo'),jan.time,clear,jan).hidden,true)
 // Out of season (July): back home at trout-lake-netters, absent from portage-landing.
 assert.equal(personAt(pl,pl.settle.people.find(p=>p.id==='oskar'),july.time,clear,july).hidden,true)
 assert.equal(personAt(tn,tn.settle.people.find(p=>p.id==='oskar'),july.time,clear,july).hidden,false)

 // Live tongs heave records heaviest cake & total cut, rejects manual ledger writes and off-season heaves.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(14,12,0),world=makeWorld(w)
 // Align to a prime slot near w.time.
 let kStart=Math.ceil(w.time/ICE_SLOT_DT)
 while(iceSlot(kStart).kind!=='prime')kStart++
 w.time=kStart*ICE_SLOT_DT
 const p1=guest('p1','Rowan',pl,'haul-ice',w)
 siteAction(world,p1,{site:pl.id,mark:'do.haul-ice'})
 const entry=ledgerBook('ice',w).entries.find(e=>e.id==='p1')
 assert.ok(entry&&entry.bestLb>=310&&entry.bestLb<=355)
 assert.equal(entry.totalLb,entry.bestLb)
 // Immediate re-heave blocked by cooldown.
 siteAction(world,p1,{site:pl.id,mark:'do.haul-ice'})
 assert.equal(ledgerBook('ice',w).entries.find(e=>e.id==='p1').cakes,1)
 // Manual ledger write rejected.
 siteAction(world,guest('p2','Cheat',pl,'ice-board',w),{site:pl.id,mark:'do.ice-board',count:999})
 assert.equal(ledgerBook('ice',w).entries.length,1)
 // Off-season heave rejected.
 const wOff={...worldOnDay(72,12,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p2','Late',pl,'haul-ice',wOff),{site:pl.id,mark:'do.haul-ice'})
 assert.equal(ledgerBook('ice',wOff).entries.length,1)
 // Gazette: 2 days before (day 8), active (day 14), result after (day 20).
 const gp={name:'Rowan',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(8,12,0)).adverts.some(a=>a.includes('Portage Landing opens the Trout Lake ice canal')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('winter ice-harvest is cutting')))
 const wAfter={...worldOnDay(20,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('Rowan')&&a.includes(entry.bestLb+' lb')))
})

test('Blueberry Fire-Tower Picnic (stop-granite-lookout, days 85-92) runs 4-ledge ripening, 4-pick lard pails, brass steelyard weigh-in, deferred voices, and Gazette notices',()=>{
 const gl=siteById.get('stop-granite-lookout'),ng=siteById.get('navvies-grade-camp'),ef=siteById.get('escarpment-survey-fly')
 assert.ok(gl&&ng&&ef)
 assert.ok(yearBuilt.has('berry'))

 // Deterministic 4-ledge berry flush reaches heavy (1.5-2.0 qt) and thin (0.4-0.7 qt).
 let hiT=null,loT=null
 for(let t=0;t<40;t+=.5){
  const f=berryFlush(t,0)
  if(f.tier==='heavy'&&hiT===null)hiT=t
  if(f.tier==='thin'&&loT===null)loT=t
 }
 assert.ok(hiT!==null&&loT!==null)
 const hi=berryPick(hiT,0),lo=berryPick(loT,0)
 assert.equal(hi.tier,'heavy');assert.ok(hi.qt>=1.5&&hi.qt<=2.0)
 assert.equal(lo.tier,'thin');assert.ok(lo.qt>=.4&&lo.qt<=.7)

 // Visiting neighbours Aldo Marchetti & Cyril Hawkes walk over during days 85-92 and return off-season.
 const aug=worldOnDay(88,14,0),may=worldOnDay(52,14,0),clear={rain:0}
 assert.equal(personAt(gl,gl.settle.people.find(p=>p.id==='lorenzo'),aug.time,clear,aug).hidden,false)
 assert.equal(personAt(gl,gl.settle.people.find(p=>p.id==='cyril'),aug.time,clear,aug).hidden,false)
 assert.equal(personAt(ng,ng.settle.people.find(p=>p.id==='lorenzo'),aug.time,clear,aug).hidden,true)
 assert.equal(personAt(ef,ef.settle.people.find(p=>p.id==='cyril'),aug.time,clear,aug).hidden,true)
 assert.equal(personAt(gl,gl.settle.people.find(p=>p.id==='lorenzo'),may.time,clear,may).hidden,true)
 assert.equal(personAt(ng,ng.settle.people.find(p=>p.id==='lorenzo'),may.time,clear,may).hidden,false)
 assert.equal(personAt(ef,ef.settle.people.find(p=>p.id==='cyril'),may.time,clear,may).hidden,false)

 // The visitors say hello, pass a word and know a face again.
 const clips=audioScript()
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.portage-landing.oskar.')).length,3)
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.portage-landing.niilo.')).length,3)
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.stop-granite-lookout.')).length,6)

 // Pick across all 4 granite ledges -> cap at 4 picks -> weigh on brass steelyard -> log to Summit Berry Tally.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(88,14,0),world=makeWorld(w)
 const p1={id:'p1',name:'Rowan',hp:100,tales:[],heard:[],travel:stand(gl,'weigh-pail',w)}
 // Weighing an empty pail fails cleanly.
 siteAction(world,p1,{site:gl.id,mark:'do.weigh-pail'})
 assert.equal(ledgerBook('berry',w).entries.length,0)
 // Pick from all 4 ledges in sequence.
 const picks=['pick-north','pick-east','pick-south','pick-west']
 for(const id of picks){
  w.time+=2
  p1.travel=stand(gl,id,w)
  siteAction(world,p1,{site:gl.id,mark:'do.'+id})
 }
 const inHand=w.province.sites.state['stop-granite-lookout.pails'].by.p1
 assert.equal(inHand.picks,4)
 assert.ok(inHand.qt>=1.6&&inHand.qt<=8.0)
 const expectedQt=inHand.qt
 // 5th pick blocked until weighed.
 w.time+=2;p1.travel=stand(gl,'pick-north',w)
 siteAction(world,p1,{site:gl.id,mark:'do.pick-north'})
 assert.equal(w.province.sites.state['stop-granite-lookout.pails'].by.p1.picks,4)
 // Weigh on brass steelyard -> records entry and empties pail.
 w.time+=1;p1.travel=stand(gl,'weigh-pail',w)
 siteAction(world,p1,{site:gl.id,mark:'do.weigh-pail'})
 assert.equal(w.province.sites.state['stop-granite-lookout.pails'].by.p1,undefined)
 const rec=ledgerBook('berry',w).entries.find(e=>e.id==='p1')
 assert.ok(rec&&Math.abs(rec.bestQt-expectedQt)<.01)
 // Manual ledger write & off-season pick rejected.
 siteAction(world,guest('p2','Cheat',gl,'berry-board',w),{site:gl.id,mark:'do.berry-board',count:99})
 assert.equal(ledgerBook('berry',w).entries.length,1)
 const wOff={...worldOnDay(52,14,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p2','Early',gl,'pick-north',wOff),{site:gl.id,mark:'do.pick-north'})
 assert.equal(ledgerBook('berry',wOff).entries.length,1)
 // Gazette: 2 days before (day 83), active (day 88), result after (day 93).
 const gp={name:'Rowan',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(83,12,0)).adverts.some(a=>a.includes('Granite Knob in two days')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('Blueberry Fire-Tower Picnic is on')))
 const wAfter={...worldOnDay(93,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('Rowan')&&a.includes(expectedQt.toFixed(1)+' qt')))
})


test('Parish Box Social (st-rochs-folly, days 62-69) runs deterministic ribbon hampers, heft clues, live bids, visiting neighbours, voices, and Gazette notices',async()=>{
 const {script:audioScript}=await import('../tools/audio/script.mjs')
 const {yearBuilt}=await import('../shared/strangers.js')
 assert.ok(yearBuilt.has('social'))
 const sr=siteById.get('st-rochs-folly'),wfc=siteById.get('wagon-family-camp'),qtr=siteById.get('quitting-time-rock')
 assert.ok(sr&&wfc&&qtr)

 // Deterministic lots cover heavy, fair, and decoy hampers, and heavy baskets visibly sag the brass spring further.
 const lots=Array.from({length:40},(_,i)=>boxLot(i))
 const heavy=lots.find(l=>l.tier==='heavy'),decoy=lots.find(l=>l.tier==='decoy')
 assert.ok(heavy&&decoy)
 assert.ok(heavy.lb>=4.0&&decoy.lb<=1.9)
 assert.ok(heavy.sag>decoy.sag+.15)
 const aOnce=boxAuction(heavy.lot*BOX_LOT_DT+4),aLast=boxAuction(heavy.lot*BOX_LOT_DT+24),aSold=boxAuction(heavy.lot*BOX_LOT_DT+27)
 assert.equal(aOnce.stage,'once')
 assert.equal(aLast.stage,'last')
 assert.equal(aSold.stage,'sold')

 // Visiting neighbours Marta McBride & Gilles Boudreau move cleanly for days 62-69.
 const clear={rain:0,storm:0}
 const jun=worldOnDay(65,12,0),oct=worldOnDay(110,12,0)
 assert.equal(personAt(sr,sr.settle.people.find(p=>p.id==='marta'),jun.time,clear,jun).hidden,false)
 assert.equal(personAt(sr,sr.settle.people.find(p=>p.id==='gilles'),jun.time,clear,jun).hidden,false)
 assert.equal(personAt(wfc,wfc.settle.people.find(p=>p.id==='marta'),jun.time,clear,jun).hidden,true)
 assert.equal(personAt(qtr,qtr.settle.people.find(p=>p.id==='gilles'),jun.time,clear,jun).hidden,true)
 assert.equal(personAt(sr,sr.settle.people.find(p=>p.id==='marta'),oct.time,clear,oct).hidden,true)
 assert.equal(personAt(wfc,wfc.settle.people.find(p=>p.id==='marta'),oct.time,clear,oct).hidden,false)
 assert.equal(personAt(qtr,qtr.settle.people.find(p=>p.id==='gilles'),oct.time,clear,oct).hidden,false)

 // The visitors say hello, pass a word and know a face again.
 const clips=audioScript()
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.st-rochs-folly.marta.')).length,3)
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.st-rochs-folly.gilles.')).length,3)

 // Live heft & bid flow on a heavy lot.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(65,12,0),world=makeWorld(w)
 // Align time to a heavy lot in 'once' stage.
 const baseLot=Math.floor(w.time/BOX_LOT_DT)
 let targetLot=baseLot
 while(boxLot(targetLot).tier!=='heavy')targetLot++
 w.time=targetLot*BOX_LOT_DT+8
 const wantLb=boxLot(targetLot).lb

 const p1=guest('p1','Clara',sr,'heft-basket',w)
 siteAction(world,p1,{site:sr.id,mark:'do.heft-basket'})
 assert.ok(events.at(-1)?.line?.includes('brass spring'))

 w.time+=1;p1.travel=stand(sr,'bid-basket',w)
 siteAction(world,p1,{site:sr.id,mark:'do.bid-basket'})
 const rec=ledgerBook('social',w).entries.find(e=>e.id==='p1')
 assert.ok(rec&&Math.abs(rec.bestLb-wantLb)<.01&&rec.won===1)

 // Winning the same lot twice is rejected.
 w.time+=4
 siteAction(world,p1,{site:sr.id,mark:'do.bid-basket'})
 assert.equal(ledgerBook('social',w).entries.find(e=>e.id==='p1').won,1)

 // Manual ledger write & off-season bid rejected.
 siteAction(world,guest('p2','Cheat',sr,'social-board',w),{site:sr.id,mark:'do.social-board',count:99})
 assert.equal(ledgerBook('social',w).entries.length,1)
 const wOff={...worldOnDay(110,12,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p2','Late',sr,'bid-basket',wOff),{site:sr.id,mark:'do.bid-basket'})
 assert.equal(ledgerBook('social',wOff).entries.length,1)

 // Gazette notices: 2 days before (day 60), active (day 65), result after (day 70).
 const gp={name:'Clara',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(60,12,0)).adverts.some(a=>a.includes('strings the bunting in two days')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('Parish Box Social is under way')))
 const wAfter={...worldOnDay(70,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('Clara')&&a.includes(wantLb.toFixed(1)+' lb')))
})

test('First-Ice Lantern Promenade (harrow-cove, days 134-141) runs singing-ice resonance, booming snuff, 5-station rounds, visiting neighbours, voices, and Gazette notices',async()=>{
 const {script:audioScript}=await import('../tools/audio/script.mjs')
 const {yearBuilt,yearTalk}=await import('../shared/strangers.js')
 assert.ok(yearBuilt.has('lantern'))
 // All 8 yearly happenings are now built and active in yearBuilt!
 for(const e of yearTalk)assert.ok(yearBuilt.has(e.id),e.id+' missing from yearBuilt')
 const hc=siteById.get('harrow-cove'),sm=siteById.get('stump-movers'),iop=siteById.get('ice-out-post')
 assert.ok(hc&&sm&&iop)

 // Deterministic singing-ice resonance covers calm (2), singing (3), and booming (0).
 assert.equal(iceSing(2).state,'calm')
 assert.equal(iceSing(2).pts,2)
 assert.equal(iceSing(12).state,'singing')
 assert.equal(iceSing(12).pts,3)
 assert.equal(iceSing(17.5).state,'booming')
 assert.equal(iceSing(17.5).pts,0)

 // Visiting neighbours Hannah Kell & Simeon Galt relocate cleanly for days 134-141.
 const clear={rain:0,storm:0}
 const dec=worldOnDay(137,15,0),jul=worldOnDay(75,15,0)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='hannah'),dec.time,clear,dec).hidden,false)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='simeon'),dec.time,clear,dec).hidden,false)
 assert.equal(personAt(sm,sm.settle.people.find(p=>p.id==='hannah'),dec.time,clear,dec).hidden,true)
 assert.equal(personAt(iop,iop.settle.people.find(p=>p.id==='simeon'),dec.time,clear,dec).hidden,true)
 assert.equal(personAt(hc,hc.settle.people.find(p=>p.id==='hannah'),jul.time,clear,jul).hidden,true)
 assert.equal(personAt(sm,sm.settle.people.find(p=>p.id==='hannah'),jul.time,clear,jul).hidden,false)
 assert.equal(personAt(iop,iop.settle.people.find(p=>p.id==='simeon'),jul.time,clear,jul).hidden,false)

 // The visitors say hello, pass a word and know a face again.
 const clips=audioScript()
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.harrow-cove.hannah.')).length,3)
 assert.equal(clips.filter(c=>c.id.startsWith('near.settle.harrow-cove.simeon.')).length,3)

 // Live promenade walk: booming snuffs match (0 progress); lighting all 5 during singing logs 15/15.
 const events=[],makeWorld=w=>({active:new Map(),w,cool:new Map(),emit:e=>events.push(e),msg:(line,sound,only)=>events.push({line,sound,only})})
 const stand=(s,id,w)=>markAt(s,s.marks.find(m=>m.id==='do.'+id),w.time,w)
 const guest=(id,name,s,mark,w)=>({id,name,hp:100,tales:[],heard:[],travel:stand(s,mark,w)})
 const w=worldOnDay(137,16,0),world=makeWorld(w)
 const baseCy=Math.floor(w.time/ICE_SING_PERIOD)*ICE_SING_PERIOD
 // Try lighting during booming window -> match snuffed, 0 stations lit.
 w.time=baseCy+17.5
 const p1=guest('p1','Nora',hc,'lantern-0',w)
 siteAction(world,p1,{site:hc.id,mark:'do.lantern-0'})
 assert.equal(w.province.sites.state['harrow-cove.lanternRounds']?.by?.p1,undefined)
 assert.ok(events.at(-1)?.snuffed===true)

 // Now light all 5 stations during singing swells -> 15/15 logged on Harrow Cove Lantern Roll.
 for(let i=0;i<5;i++){
  w.time=baseCy+(i+1)*ICE_SING_PERIOD+11.5
  p1.travel=stand(hc,'lantern-'+i,w)
  siteAction(world,p1,{site:hc.id,mark:'do.lantern-'+i})
 }
 const rec=ledgerBook('lantern',w).entries.find(e=>e.id==='p1')
 assert.ok(rec&&rec.rounds===1&&rec.bestScore===15)
 assert.equal(w.province.sites.state['harrow-cove.lanternRounds'].by.p1,undefined)

 // Manual ledger write & off-season rejected.
 siteAction(world,guest('p2','Cheat',hc,'lantern-board',w),{site:hc.id,mark:'do.lantern-board',count:99})
 assert.equal(ledgerBook('lantern',w).entries.length,1)
 const wOff={...worldOnDay(75,16,0),province:w.province},offWorld=makeWorld(wOff)
 siteAction(offWorld,guest('p2','Summer',hc,'lantern-0',wOff),{site:hc.id,mark:'do.lantern-0'})
 assert.equal(ledgerBook('lantern',wOff).entries.length,1)

 // Gazette notices: 2 days before (day 132), active (day 137), result after (day 142).
 const gp={name:'Nora',tales:[],stats:{}}
 assert.ok(gazette('cairn',gp,worldOnDay(132,12,0)).adverts.some(a=>a.includes('freezing bucket-shells')))
 assert.ok(gazette('cairn',gp,w).adverts.some(a=>a.includes('Lantern Promenade is lit')))
 const wAfter={...worldOnDay(142,12,0),province:w.province}
 assert.ok(gazette('cairn',gp,wAfter).adverts.some(a=>a.includes('Nora')&&a.includes('15/15 resonance')))
})

test('both walks for the letter have two optional halts in order',async()=>{
 const {wayside,connection}=await import('../shared/reeds.js')
 const r={step:2,school:siteById.get('miss-pells-school'),hives:siteById.get('the-tuned-hives')}
 const gate=connection(r,loadAtlas())
 for(const [start,end,first,last] of [[gate,r.school,'first-bell','tin-dipper'],[r.school,r.hives,'lesson-outside','bee-linen']]){
  const a=wayside(r,start),b=wayside(r,a)
  assert.equal(a.id,first);assert.equal(b.id,last)
  assert.ok(!wayside(r,b)&&!wayside(r,end))
  for(const s of [a,b]){
   assert.ok(oddThings.has(s.id)&&siteById.get(s.id).marks.some(m=>m.doing))
   const cross=(s.x-start.x)*(end.z-start.z)-(s.z-start.z)*(end.x-start.x)
   assert.ok(Math.abs(cross)/Math.hypot(end.x-start.x,end.z-start.z)<12)
  }
  r.step++
 }
})
