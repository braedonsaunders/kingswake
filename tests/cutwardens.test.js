import {FERRY_ID,westArmFerryPose} from '../shared/westArmFerry.js'
import {build} from '../server/flotilla.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {World} from './sailors.js'
import {readJob,stepTarget,ready,jobById} from '../shared/jobs.js'
import {rankOf,orders} from '../shared/orders.js'
import {cookFire} from '../shared/cookFire.js'
import {siteAction} from '../server/places.js'
import {siteById,toWorld,markAt} from '../shared/sites.js'
import {defeat,tickNavy,navyAction} from '../server/navy.js'
import {tickJobs} from '../server/jobs.js'
import {surveyDens} from '../server/greatBeasts.js'
import {hitAnimal} from '../server/hunt.js'
import {settlePeople} from '../shared/settle/kit.js'
const fort=siteById.get('second-bell')
const act=orders.cutwardens.quests
const here=(world,p,o,extra={})=>{
 p.ship.active=false
 p.travel={x:o.x,z:o.z,y:world.atlas.height(o.x,o.z),yaw:0,pitch:0,steps:0,...extra}
}
for(const pair of [false,true])for(const path of [0,1])test('Second Bell · '+(pair?'two hands':'one hand')+' · choice '+(path+1),()=>{
 const world=new World(),{w}=world,a=world.add('cedar','Cedar'),b=pair&&world.add('birch','Birch'),party=pair?[a,b]:[a]
 if(path){
  const hull=build(a,{hull:'mackinaw',name:'Keep Me'},world.atlas.ports[0])
  hull.goods.wood=7
  a.ships.push(hull)
 }
 if(pair)w.clans=[{id:++w.serial,name:'The pair',lead:a.id,with:[a.id,b.id],asked:[]}]
 const names=()=>settlePeople(fort,fort._ground,630,null,null,w).map(o=>o.name)
 assert.ok(!names().includes('Thimble'))
 const actOn=(p,id,op,extra)=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,...extra})
 for(const p of party)actOn(p,'cutwardens','joinOrder')
 assert.equal(act.length,14)
 for(const [num,id] of act.entries()){
  w.time=620
  const port=world.atlas.ports.find(o=>o.id===jobById(id)._giver.place)
  if(port)attend(district(world.atlas,port),w.time)
  const current=()=>readJob(id,a.jobs),target=()=>stepTarget(current(),w.time,w,a.id)
  assert.ok(ready(jobById(id),a.jobs),id)
  const move=(q,extra)=>{for(const p of party)here(world,p,q,extra)}
  move(target())
  actOn(a,id,'accept')
  if(b)actOn(b,id,'join')
  for(const p of party)assert.ok(p.jobs.open[id],id+' signed on')
  for(let i=0;i<15&&!a.jobs.done[id];i++){
   const e=current(),st=e.step,q=target()
   assert.ok(q,id+' has a map target for '+st.do)
   move(q)
   if(st.ship){
    for(const p of party){
     if(p===b&&path){
      here(world,p,q,{aboard:a.id})
      p.ship.x=q.x+5000
      continue
     }
     p.travel=null
     Object.assign(p.ship,{x:q.x,z:q.z,active:true,anchor:false,hp:100,yaw:0})
    }
    tickJobs(world)
    const ships=w.fleet.enemies.filter(o=>o.contract?.id===id)
    assert.equal(ships.length,1,'one enemy company')
    assert.equal(ships[0].testing,undefined)
    if(st.prize&&!path){
     defeat(world,ships[0],a.ship,false)
     assert.equal(current().index,e.index)
     w.time+=21
     tickJobs(world)
     defeat(world,w.fleet.enemies.find(o=>o.contract?.id===id&&o.hp>0),a.ship,true)
    }else defeat(world,ships[0],a.ship,!!path||!!st.prize)
   }else if(st.do==='clear'){
    tickJobs(world)
    const foes=w.province.enemies.filter(o=>o.jobSpawn?.jobId===id)
    assert.equal(foes.length,st.n)
    for(const enemy of foes)world.marches.strike(enemy,b||a,enemy.hp)
   }else if(st.do==='hunt'){
    w.time=4100
    surveyDens(world.marches,party.map(p=>({...p.travel,id:p.id,hp:p.hp})))
    const hound=world.marches.hunt.animals['den:'+st.den+'/0']
    assert.ok(hound,'real den at night')
    hitAnimal(world.marches,hound,b||a,999)
    w.time=620
   }else if(st.do==='escort'){
    if(q.kind==='escortStart')actOn(a,id,'step')
    const escort=Object.values(w.province.jobs.escorts).find(o=>o.jobId===id)
    assert.ok(escort)
    if(path){
     // Walk Til to the west ramp, board and follow the deck across.
     w.time=600
     for(const x of [-33905,-33896,-33888]){
      move({x,z:1390},{y:.8})
      for(let j=0;j<25;j++)tickJobs(world)
     }
     for(let j=0;j<450&&current().step?.do==='escort';j++){
      w.time=600+j*.1
      move(westArmFerryPose(w.time),{rideSite:{id:FERRY_ID},y:.8})
      tickJobs(world)
     }
     if(current().step.do==='escort'){
      move({x:-33796,z:1390},{y:.8})
      tickJobs(world)
     }
    }else{
     move(escort,{row:true})
     tickJobs(world)
     move(target(),{row:true})
     tickJobs(world)
    }
   }else if(st.do==='reach'){
    if(st.light){
     tickJobs(world)
     assert.equal(current().index,e.index)
     for(const p of party)p.tool='lantern'
     w.time=st.light==='dusk'?1130:1600
    }
    if(st.depth||st.above){
     tickJobs(world)
     assert.equal(current().index,e.index,'walking across the map point is not enough')
     if(st.depth)for(const p of party)Object.assign(p.travel,{swim:true,depth:st.depth+.1,y:-.69-st.depth})
     else{
      const tower=fort.marks.find(m=>m.id==='up.east-light')
      move(markAt(fort,tower,w.time,w))
      for(const p of party)siteAction(world,p,{site:fort.id,mark:tower.id})
     }
    }
    tickJobs(world)
   }else if(st.do==='choose'){
    for(const p of party){
     if(st.options[path].need)p.tool=st.options[path].need
     actOn(p,id,'step',{choice:path})
    }
   }else{
    if(st.good==='spitfish'){
     const fire=toWorld(fort,...fort.settle.hearth)
     move(fire)
     assert.ok(cookFire(world.atlas,w.province,a.travel))
     const at=w.time
     world.action(a,{type:'roast',op:'start',key:'fish'})
     w.time+=3
     world.action(a,{type:'roast',op:'finish',at})
     assert.ok(a.goods.spitfish)
     move(target())
    }
    actOn(a,id,'step')
   }
   for(const p of party)assert.ok(p.jobs.done[id]||p.jobs.open[id].s>e.index,id+' · '+st.do+' · '+e.index+' · '+p.name)
  }
  for(const p of party){
   assert.ok(p.jobs.done[id],id)
   assert.equal(p.jobs.orders.cutwardens.standing,num+1)
   assert.equal(rankOf(p,'cutwardens'),num<3?1:num<7?2:num<12?3:num<19?4:5)
  }
  if(!num)assert.ok(names().includes('Thimble'))
 }
 for(const p of party){
  if(path&&p===a)assert.equal(p.ships.find(o=>o.name==='Keep Me').goods.wood,7)
  assert.ok(p.ships.some(o=>o.escort===p.id&&o.officers.captain.name==='Brass'))
  assert.equal(p.jobs.done['bell.beat'].e,path?'drum':'witness')
  assert.equal(p.jobs.done['bell.cuff'].e,path?'keep':'lodge')
 }
})

test('Icebound raiders fight ashore. A thaw preserves that crew, and a missed run restarts at the bank',()=>{
 const world=new World(),{w}=world,p=world.add('ice','Ice'),id='bell.tongue'
 const current=()=>readJob(id,p.jobs)
 const move=()=>here(world,p,stepTarget(current(),w.time,w,p.id))
 p.preview=1
 p.jobs.orders={cutwardens:{standing:3,state:'joined'}}
 p.jobs.open[id]={s:1,b:[]}
 move()
 tickJobs(world)
 assert.equal(current().step.ship,undefined)
 p.preview=7
 move()
 tickJobs(world)
 const crew=w.province.enemies.filter(e=>e.jobSpawn?.jobId===id)
 assert.equal(crew.length,4)
 for(const enemy of crew)world.marches.strike(enemy,p,enemy.hp)
 assert.equal(current().index,2)
 w.time+=current().step.within+1
 move()
 tickJobs(world)
 assert.ok(current().record.expired)
 move()
 tickJobs(world)
 assert.ok(!current().record.expired)
 move()
 tickJobs(world)
 assert.equal(current().index,3)
})

test('A party can follow the chain when another hunter got there first',()=>{
 const world=new World(),p=world.add('trail','Trail'),id='bell.sledge'
 p.jobs.orders={cutwardens:{standing:4,state:'joined'}}
 p.jobs.open[id]={s:1,b:[]}
 world.w.province.taken['den:barrowhound/0']=world.w.time+200
 tickJobs(world)
 assert.equal(readJob(id,p.jobs).index,1)
 here(world,p,stepTarget(readJob(id,p.jobs)))
 tickJobs(world)
 assert.equal(readJob(id,p.jobs).index,2)
})

test('Ladle holds a bunk for members of the watch',()=>{
 const world=new World(),{w}=world,p=world.add('sleep','Sleep')
 w.time=620
 const mark=fort.marks.find(m=>m.id==='ladle')
 const choice=mark.talk.nodes.first.choices.findIndex(c=>c.bed)
 assert.ok(choice>=0)
 const bed=()=>siteAction(world,p,{site:fort.id,mark:mark.id,node:'first',choice})
 here(world,p,markAt(fort,mark,w.time,w))
 bed()
 assert.ok(!p.resting)
 w.time+=1
 world.action(p,{type:'job',op:'joinOrder',id:'cutwardens',rev:p.jobs.rev})
 bed()
 assert.equal(p.resting,'inn:second-bell')
})

for(const board of [false,true])test('Hook Knife · '+(board?'win a boarding action':'lose a cutter and keep the contract'),()=>{
 const world=new World(),{w}=world,p=world.add('trial','Trial'),id='bell.tongue'
 p.jobs.orders={cutwardens:{standing:3,state:'joined'}}
 p.jobs.open[id]={s:1,b:[]}
 const step=()=>readJob(id,p.jobs),q=stepTarget(step(),w.time,w,p.id),s=p.ship
 p.travel=null
 Object.assign(s,{x:q.x,z:q.z,active:true,anchor:true,hp:65,yaw:0,grace:0})
 tickJobs(world)
 const enemy=w.fleet.enemies.find(o=>o.contract?.id===id)
 assert.ok(enemy)
 const tick=n=>{for(let i=0;i<n;i++){w.time+=.1;tickNavy(world);tickJobs(world)}}
 const order=(op,choice)=>navyAction(world,p,{type:'navy',op,rev:s.rev,choice})
 if(board){
  // Start alongside after the rigging has been shot away.
  Object.assign(enemy,{x:s.x+20,z:s.z,rig:0})
  order('board');order('marines')
  tick(27)
  for(let i=0;i<8&&s.board;i++){tick(11);order('fight',s.board.stance)}
  assert.equal(s.prizes,1)
  assert.equal(step().index,2)
 }else{
  for(let i=0;i<1400&&s.active;i++)tick(1)
  assert.equal(s.active,false)
  assert.ok(enemy.hp>0)
  assert.equal(step().index,1)
  assert.equal(p.jobs.orders.cutwardens.standing,3)
 }
})

test('A fallen snapper leaves the salvagers on shore, even after a reload',()=>{
 const world=new World(),p=world.add('punt','Punt'),id='bell.shell'
 p.jobs.orders={cutwardens:{standing:10,state:'joined'}}
 p.jobs.open[id]={s:0,b:[]}
 world.w.province.taken['den:vesksnapper/0']=world.w.time+200
 tickJobs(world)
 p.jobs=JSON.parse(JSON.stringify(p.jobs))
 world.w.time+=300
 const target=readJob(id,p.jobs)
 assert.equal(target.step.do,'clear')
 here(world,p,stepTarget(target))
 tickJobs(world)
 assert.equal(world.w.province.enemies.filter(o=>o.jobSpawn?.jobId===id).length,3)
})
