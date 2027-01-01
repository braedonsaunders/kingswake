import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {castLane,seam,rank} from '../shared/angling.js'
import {seeded} from '../shared/rules.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {tickAngling} from '../server/angling.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {herbsNear,standing} from '../shared/herbs.js'
import {yearStartFor} from '../shared/season.js'
import {hasFlag} from '../shared/colours.js'
import {onJobClearKill,tickJobs} from '../server/jobs.js'
import {dens} from '../shared/greatBeasts.js'

const line='corkwater.line',site=siteById.get('corkwater')
function shore(world,p,q){
 const {x,z}=q
 p.travel={x,z,y:Math.max(world.atlas.height(x,z),siteFloor(x,z,9)),yaw:0,pitch:0,steps:0}
}
function fish(world,p){
 shore(world,p,toWorld(site,0,44.2))
 p.travel.yaw=site.yaw+Math.PI
 const send=(op,a)=>world.action(p,{type:'angling',op,...a})
 const tick=()=>{world.w.time+=.1;tickAngling(world)}
 const lane=castLane(world.atlas,p.travel,rank(p.angling.xp))
 assert.ok(lane,'open water at long pier')
 const held=Math.acos(1-2*seam(p.travel,lane,world.w.time))*1.32/Math.PI
 send('wind',{lure:0})
 for(let i=0;i<Math.round(held*10);i++)tick()
 send('cast',{held})
 for(let i=0;i<220&&p.fishing.phase!=='bite';i++)tick()
 assert.equal(p.fishing.phase,'bite')
 for(let i=0;i<5;i++)tick()
 send('strike')
 let reeling=false
 for(let i=0;i<800&&p.fishing.phase==='fight';i++){
  const f=p.fishing
  if(f.tension<.38)reeling=true
  if(f.tension>.63)reeling=false
  send('play',{lean:-f.side,reeling});tick()
 }
 assert.equal(p.fishing.phase,'net')
 send('net')
 assert.ok(p.angling.landed)
 send('harvest',{choice:'cook'})
}
function pick(l,p){
 const h=herbsNear(l.atlas,site.x,site.z,300).find(h=>h.k==='willow'&&standing(l.w,h))
 assert.ok(h)
 shore(l,p,h)
 l.action(p,{type:'pick',id:h.id})
}
function doStep(l,p,id,choice=0){
 const e=readJob(id,p.jobs),target=stepTarget(e,l.w.time,l.w,p.id)
 shore(l,p,target)
 l.action(p,{type:'job',op:'step',id,choice,rev:p.jobs.rev})
 assert.ok(p.jobs.done[id]||p.jobs.open[id]?.s>e.index,id+' '+e.index+' '+e.step.do)
}
function load(edit){
 const a=new World(),p=a.add('old','Reed')
 a.remove(p)
 delete p.jobs.westWaters
 edit(p)
 const w=new World(JSON.parse(JSON.stringify(a.save())))
 return [w,w.add('old','Reed')]
}
test('old rights follow a berth, a visit or an elven job once, and never a new purchase',()=>{
 for(const edit of [p=>p.ship.known.push('pine'),p=>p.jobs.done['oak.stone']=1,p=>p.places.push('elm'),p=>p.ship.owned.push('mackinaw')]){
  const [,p]=load(edit);assert.equal(p.jobs.warren,true)
 }
 const [l,p]=load(p=>p.ship.known.push('drift'))
 assert.ok(!p.jobs.warren)
 l.remove(p);p.ship.owned.push('mackinaw')
 assert.ok(!l.add('old','Reed').jobs.warren)
})
const early=['shanty.morning','shanty.cut',line,'still.witness','still.boat','oak.stone','drift.things','bell.blood']
test('a journal at any old handoff keeps one open story, its branch and its next speaker',()=>{
 for(const [i,id] of early.entries()){
  const rec={s:id===line?3:id==='drift.things'?2:0,n:0,b:id==='drift.things'||id===line?[1]:[]}
  const [l,p]=load(p=>{
   p.jobs.done=Object.fromEntries(early.slice(0,i).map(k=>[k,1]))
   p.jobs.open={[id]:rec};p.jobs.track=id
  })
  assert.equal(p.jobs.track,id)
  assert.deepEqual(Object.keys(p.jobs.open),[id])
  assert.deepEqual(p.jobs.open[id],id===line?{...rec,s:5,supper:3}:rec)
  if(i>=3)assert.ok(p.jobs.done['haddo.light'])
  if(id===line){doStep(l,p,id);assert.ok(p.jobs.open['haddo.light'])}
 }
})
test('a companion’s landing and loose goods cannot fill a second sailor’s bowl',()=>{
 const l=new World(),p=l.add('p','Rowan'),q=l.add('q','Reed')
 l.w.time=720;l.w.yearStart=yearStartFor(l.w.time,7,10);l.anglerRandom=seeded(791)
 for(const a of [p,q]){
  a.jobs.open={[line]:{s:5,n:0,b:[1]}};a.jobs.track=line
  a.kin=[a===p?q.id:p.id];a.goods.willow=2;a.goods.fish=1
 }
 fish(l,p);pick(l,q)
 assert.equal(p.jobs.open[line].supper,1)
 assert.equal(q.jobs.open[line].supper,2)
 pick(l,p)
 const t=stepTarget(readJob(line,p.jobs),l.w.time,l.w,p.id)
 shore(l,q,t)
 l.action(q,{type:'job',op:'step',id:line,rev:q.jobs.rev})
 doStep(l,p,line)
 assert.ok(q.jobs.open[line]&&q.shipless&&p.jobs.open['haddo.light'])
})

import {iceClock,bearingIce} from '../shared/ice.js'
import {plot,hulls} from '../shared/navy.js'
import {warren,checkedAtWarren} from '../shared/sluice.js'
import {tickNavy} from '../server/navy.js'

test('the full line, including a shallow canoe detour, checks the flying cloth going east only',()=>{
 const p={jobs:{flags:['elf']}},h=hulls.swift
 for(let z=warren.north;z<=warren.south;z+=5){
  const from={x:warren.x-90,z,yaw:1.3,paint:'elf'},to={...from,x:warren.x+12}
  assert.ok(checkedAtWarren(p,from,to,h))
  assert.ok(!checkedAtWarren(p,to,from,h))
  from.ensign='elf'
  assert.ok(checkedAtWarren(p,from,to,hulls.skiff))
  assert.ok(checkedAtWarren({jobs:{}},from,to,h))
  assert.ok(!checkedAtWarren(p,from,to,h))
  assert.ok(!checkedAtWarren({jobs:{warren:true}},from,to,hulls.dugout))
 }
})

for(const month of [7,1])for(const n of [1,2])test((month===7?'July':'January')+' from the first fire to the far side · '+n+' aboard',()=>{
 const notices=[],l=new World(null,m=>notices.push(m)),{w,atlas}=l
 w.time=720;w.yearStart=yearStartFor(w.time,month,9)
 iceClock(atlas,w,plot)
 const party=Array.from({length:n},(_,i)=>l.add('new'+i,i?'Reed':'Rowan')),p=party[0]
 for(const q of party)q.kin=party.filter(o=>o!==q).map(o=>o.id)
 l.anglerRandom=seeded(791)
 // Move between the actual targets, leaving the long travel legs to
 // winterPassage. Use combat credit, with no victory needed at Haddo.
 function play(id){
  for(let k=0;k<32;k++){
   const a=party.find(o=>o.jobs.open[id])
   if(!a)break
   for(const port of atlas.ports)if(['west','drift','oak'].includes(port.id))attend(district(atlas,port),w.time,'',w.province.justice)
   const e=readJob(id,a.jobs),t=stepTarget(e,w.time,w,a.id)
   for(const o of party)if(o.jobs.open[id]){
    if(e.step.afloat){
     assert.ok(!bearingIce(atlas,t.x,t.z))
     o.travel=null;Object.assign(o.ship,{x:t.x,z:t.z,active:true})
    }else{shore(l,o,t);o.ship.active=false}
   }
   if(e.step.do==='clear'){onJobClearKill(l,a,{...t,jobSpawn:{owner:a.id,jobId:id}});continue}
   if(e.step.do==='slay'){
    a.gifts={...a.gifts,[dens[e.step.beast].gift]:{at:w.time}}
    tickJobs(l);continue
   }
   if(e.step.do==='mend')a.goods.wood=4
   if(id===line&&e.index===5&&a.jobs.open[id].supper!==3){
    for(const o of party){fish(l,o);pick(l,o)}
    continue
   }
   const act=()=>l.action(a,{type:'job',op:'step',id,choice:id==='drift.things'?1:0,rev:a.jobs.rev})
   if(id==='haddo.light'&&e.index===1&&w.time<1600){
    act();assert.equal(a.jobs.open[id].s,1)
    w.time=1720;iceClock(atlas,w,plot)
    w.province.tracks.borrower={...t,den:'borrower',hp:100,target:a.id}
   }
   act()
   if(id==='haddo.light'&&e.index===1){
    assert.ok(!a.gifts?.[dens.borrower.gift])
    delete w.province.tracks.borrower
   }
   assert.ok(a.jobs.done[id]||a.jobs.open[id]?.s>e.index,id+' '+e.index+' '+notices.at(-1)?.text)
  }
  for(const o of party)assert.ok(o.jobs.done[id],id+' for '+o.name)
 }
 for(const id of ['shanty.morning','shanty.cut',line,'haddo.light','still.witness','drift.things','still.boat']){
  play(id)
  if(id===line)for(const o of party)assert.equal(o.ship.hull,'skiff')
 }
 for(const o of party){
  assert.equal(o.ship.hull,'swift')
  assert.equal(o.jobs.track,'still.colours')
  assert.ok(!o.jobs.warren&&!hasFlag(o,'elf'))
 }
 play('still.colours')
 for(const o of party){
  assert.deepEqual(o.jobs.flags,['elf'])
  o.travel=null
  if(o!==p){o.mate=p.id;o.own=o.ship;o.ship=p.ship}
 }
 const s=p.ship,start={active:true,x:-32455,z:2356,yaw:Math.PI/2,speed:10,sail:2,canvas:.8,anchor:false,turn:0,sway:0}
 const pass=()=>{for(let i=0;i<65;i++){w.time+=.1;tickNavy(l)}}
 Object.assign(s,start)
 const hp=s.hp
 pass()
 assert.ok(s.x<warren.x-6&&s.hp===hp)
 assert.ok(notices.some(o=>o.text?.includes('Elven pilot')))
 assert.ok(w.fleet.warren.some((v,i)=>v.x!==warren.stations[i][0]))
 Object.assign(s,start)
 l.action(p,{type:'navy',op:'ensign',flag:'elf'})
 assert.equal(s.ensign,'elf')
 pass()
 assert.ok(s.x>warren.x,'blocked with fir at '+s.x+','+s.z)
 for(const o of party)if(o!==p){o.ship=o.own;delete o.own;delete o.mate}
 play('oak.stone')
 for(const o of party)assert.ok(o.jobs.warren&&o.jobs.open['bell.blood'])
})

test('the grove clears the crew still signed on, even a hand at a different step',()=>{
 const l=new World(),p=l.add('lead','Moss'),q=l.add('hand','Bee'),visitor=l.add('shore','Ida')
 const id='oak.stone'
 p.jobs.done={'still.boat':1,'drift.things':1}
 p.jobs.open={[id]:{s:0,b:[],n:0}}
 q.mate=p.id;q.own=q.ship;q.ship=p.ship
 for(let k=0;k<12&&p.jobs.open[id];k++){
  const e=readJob(id,p.jobs)
  if(e.step.do==='slay'){
   p.gifts={...p.gifts,[dens[e.step.beast].gift]:{at:l.w.time}}
   tickJobs(l)
  }else doStep(l,p,id)
 }
 assert.ok(p.jobs.done[id]&&q.jobs.warren&&!visitor.jobs.warren)
 assert.ok(!q.jobs.done[id]&&q.jobs.open['shanty.morning'])
 delete q.mate;q.ship=q.own;delete q.own
 l.remove(q)
 assert.equal(new World(JSON.parse(JSON.stringify(l.save()))).add('hand','Bee').jobs.warren,true)
})

test('old journals spend two minutes on the lake without repaying a prize or losing a hull',()=>{
 for(const page of ['still.boat','drift.things']){
  const [l,p]=load(p=>{
   p.jobs.done=Object.fromEntries(early.slice(0,early.indexOf(page)).map(k=>[k,1]))
   p.jobs.open={[page]:{s:0,b:[],n:0}};p.jobs.track=page
   p.gold=123
   if(page==='drift.things')delete p.shipless
   p.ship.name='Reed’s Luck'
  })
  const hull=p.ship.hull,book=JSON.stringify(p.jobs)
  for(let i=0;i<1200;i++)l.tick()
  assert.equal(p.ship.hull,hull)
  assert.equal(p.ship.name,'Reed’s Luck')
  assert.equal(p.gold,123)
  assert.equal(JSON.stringify(p.jobs),book)
 }
})

test('Tam and Moss give directions for the work still ahead in an old book',()=>{
 for(const page of ['still.boat','oak.stone','drift.things']){
  const [l,p]=load(p=>{
   p.jobs.done=Object.fromEntries(early.slice(0,early.indexOf(page)).map(k=>[k,1]))
   p.jobs.open={[page]:{s:page==='drift.things'?4:page==='oak.stone'?3:0,b:page==='drift.things'?[1]:[],n:0}}
   p.jobs.track=page
   if(page!=='still.boat')delete p.shipless
  })
  if(page==='oak.stone'){
   p.gifts={...p.gifts,[dens.redthroat.gift]:{at:l.w.time}}
   tickJobs(l)
   assert.match(readJob(page,p.jobs).after,/Lew Hart/)
  }
  if(page==='still.boat'){
   l.w.time=720
   attend(district(l.atlas,l.atlas.ports.find(o=>o.id==='west')),l.w.time,'',l.w.province.justice)
   doStep(l,p,page)
  }
  const id='drift.things'
  assert.ok(p.jobs.open[id])
  Object.assign(p.jobs.open[id],{s:4,b:[1]})
  doStep(l,p,id)
  const last=readJob(id,p.jobs)
  assert.doesNotMatch(last.after,/Osric/)
  assert.match(last.after,page==='still.boat'?/Still Water/:/Fara Nine/)
  assert.ok(p.jobs.open[page==='still.boat'?'still.colours':'bell.blood'])
 }
})
