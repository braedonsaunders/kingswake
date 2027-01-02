import {flotilla} from '../server/convoy.js'
import {FERRY_ID,westArmFerryPose} from '../shared/westArmFerry.js'
import {build} from '../server/flotilla.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {World} from './sailors.js'
import {boardJobs,offersOf,readJob,stepTarget,ready,jobById} from '../shared/jobs.js'
import {rankOf,orders} from '../shared/orders.js'
import {cookFire} from '../shared/cookFire.js'
import {siteAction} from '../server/places.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'
import {walkable} from '../shared/lakeside.js'
import {bearingIce} from '../shared/ice.js'
import {siteById,toWorld,markAt,siteFloor} from '../shared/sites.js'
import {defeat,tickNavy,navyAction} from '../server/navy.js'
import {tickJobs} from '../server/jobs.js'
import {hideDamage,surveyDens} from '../server/greatBeasts.js'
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
 assert.equal(act.length,21)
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
   if(st.who&&['choose','ask'].includes(st.do)){
    const at=world.atlas.ports.find(o=>o.id===st.who.split('.')[0])
    if(at)attend(district(world.atlas,at),w.time)
   }
   move(target())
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
    if(st.convoy){
     tickJobs(world)
     assert.ok(!w.fleet.enemies.some(o=>o.contract?.id===id&&o.hp>0),'wait for the last boat')
     const rescue=a.ships.find(o=>o.officers?.captain?.name==='Brass')
     rescue.active=false
     w.time+=4
     assert.ok(flotilla(world,[a.ship]).includes(rescue),'Brass casts off and joins the fight')
    }
    tickJobs(world)
    const ships=w.fleet.enemies.filter(o=>o.contract?.id===id&&o.hp>0)
    assert.equal(ships.length,1,id+' one enemy company on '+e.index)
    assert.equal(ships[0].testing,undefined)
    const enemy=ships[0]
    assert.equal(enemy.hp,enemy.rating,'the interceptors come out undamaged')
    assert.ok(enemy.ready.left>w.time&&enemy.ready.left<=w.time+2)
    if(st.convoy){
     assert.equal(enemy.fit.cloth,'hemp')
     assert.ok(enemy.officers.gunner.level>1)
    }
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
    if(st.relay&&b){
     here(world,b,toWorld(fort,0,-23))
     here(world,a,toWorld(fort,0,22))
    }
    if(st.light){
     w.time=620
     tickJobs(world)
     assert.equal(current().index,e.index)
     for(const p of party)p.tool='lantern'
     w.time=st.light==='dusk'?1430:1600
    }
    if(st.depth||st.above){
     tickJobs(world)
     assert.equal(current().index,e.index,'walking across the map point is not enough')
     if(st.depth)for(const p of party)Object.assign(p.travel,{swim:true,depth:st.depth+.1,y:-.69-st.depth})
     else if(id==='bell.lamps'){
      const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='lamp'))
      move(q,{y:d.level(0,-65)})
     }else{
      if(id==='bell.chair')w.time=870
      const tower=fort.marks.find(m=>m.id==='up.east-light')
      move(markAt(fort,tower,w.time,w))
      for(const p of party)siteAction(world,p,{site:fort.id,mark:tower.id})
     }
    }
    tickJobs(world)
   }else if(st.do==='choose'){
    for(const p of party){
     if(st.options[path].need)p.tool=st.options[path].need
     actOn(p,id,'step',{choice:p===b&&id==='bell.bowl'?1-path:path})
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
   if(a.jobs.done[id]&&orders.cutwardens.ranks.some(r=>r.need===num+1)){
    assert.ok(st.who?.startsWith(fort.id+'.'),id+' promotes at Second Bell')
   }
   for(const p of party)assert.ok(p.jobs.done[id]||p.jobs.open[id].s>e.index,id+' · '+st.do+' · '+e.index+' · '+p.name)
  }
  for(const p of party){
   assert.ok(p.jobs.done[id],id)
   assert.equal(p.jobs.orders.cutwardens.standing,num+1)
   assert.equal(rankOf(p,'cutwardens'),num<3?1:num<7?2:num<12?3:num<19?4:5)
  }
  if(id==='bell.chair'){
   const row=settlePeople(fort,fort._ground,630,null,null,w)
   assert.equal(row.filter(o=>Math.hypot(o.x+5.8,o.z+4.5)<3).length,5)
   const meeting=stepTarget(readJob('bell.bowl',a.jobs),630,w,a.id)
   const spot=toWorld(fort,-3.14,-5.21)
   assert.ok(Math.hypot(meeting.x-spot.x,meeting.z-spot.z)<.1)
  }
  if(!num)assert.ok(names().includes('Thimble'))
 }
 for(const p of party){
  if(path&&p===a)assert.equal(p.ships.find(o=>o.name==='Keep Me').goods.wood,7)
  assert.ok(p.ships.some(o=>o.escort===p.id&&o.officers.captain.name==='Brass'))
  const vote=p===b?1-path:path
  assert.equal(p.jobs.done['bell.bowl'].e,vote?'removed':'oars')
  assert.equal(p.jobs.done['bell.answer'].e,path?'boats':'shore')
  assert.equal(p.ship.officers[vote?'mage':'bosun'].name,vote?'Alba Pike':'Ned Tallow')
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

test('A printed warning puts only that company’s hands on the launch, even through a freeze and reload',()=>{
 const world=new World(),{w}=world,a=world.add('press','Press'),b=world.add('seal','Seal'),id='bell.store'
 w.clans=[{id:++w.serial,name:'The pair',lead:a.id,with:[a.id,b.id],asked:[]}]
 for(const p of [a,b]){
  p.jobs.orders={cutwardens:{state:'joined',standing:16}}
  p.jobs.done['bell.weight']={e:p===a?'print':'sealed'}
  p.jobs.open[id]={s:4,b:[0]}
  here(world,p,toWorld(siteById.get('watch-store'),-7,-7))
 }
 assert.ok(readJob(id,a.jobs).step.prize)
 assert.equal(readJob(id,b.jobs).step.do,'find')
 world.action(b,{type:'job',op:'step',id,rev:b.jobs.rev})
 assert.equal(readJob(id,b.jobs).index,5)
 assert.equal(readJob(id,a.jobs).index,4)
 a.preview=1
 tickJobs(world)
 const saved=JSON.parse(JSON.stringify(a.jobs))
 assert.equal(readJob(id,saved).step.who,'the boom guard on the beach')
 a.preview=7
 tickJobs(world)
 assert.equal(readJob(id,a.jobs).step,readJob(id,saved).step)
})

test('A summer lamp needs darkness. In winter it can be dark on the same hour.',()=>{
 const world=new World(),{w}=world,p=world.add('light','Light'),id='bell.answer'
 p.jobs.orders={cutwardens:{state:'joined',standing:20}}
 p.jobs.open[id]={s:2,b:[]}
 p.tool='lantern'
 w.time=1390
 here(world,p,toWorld(fort,0,81))
 tickJobs(world)
 assert.equal(readJob(id,p.jobs).index,2)
 p.preview=1
 tickJobs(world)
 assert.equal(readJob(id,p.jobs).index,3)
})

test('Neither verdict removes Ladle’s place at supper',()=>{
 const world=new World(),{w}=world
 w.province.jobs.changes['bell.chair']={hearing:true}
 for(const end of ['removed','oars']){
  w.province.jobs.changes['bell.bowl']={end,heard:true}
  const folk=settlePeople(fort,fort._ground,1230,null,null,w)
  const seat=folk.find(o=>o.id==='ladle')
  assert.equal(seat.x,end==='removed'?-6.91:-5.8)
  assert.ok(Math.hypot(seat.x+5.8,seat.z+4.5)<2)
 }
})

for(const winter of [false,true])test('The seven port patrols pay locally without promotion · '+(winter?'ice':'open water'),()=>{
 const world=new World(),{w}=world,p=world.add('watch','Watch'),b=p.jobs
 if(winter)p.preview=1
 const portIds=['crown','elm','saint','salt','pine','lamp','kiln']
 assert.equal(orders.cutwardens.contacts.length,portIds.length)
 const action=(id,op)=>world.action(p,{type:'job',op,id,rev:b.rev})
 assert.equal(boardJobs('crown',p,w).length,0)
 action('cutwardens','joinOrder')
 b.orders.cutwardens.standing=3
 for(const port of portIds){
  w.time=620
  const town=district(world.atlas,world.atlas.ports.find(s=>s.id===port))
  attend(town,w.time)
  assert.ok(town.lots.some(l=>['notice','gate'].includes(l.type)))
  const posted=()=>boardJobs(port,p,w).find(j=>j.id==='patrol.'+port)
  const {id}=posted(),current=()=>readJob(id,b),target=()=>stepTarget(current(),w.time,w,p.id)
  const gold=p.gold,job=jobById(id)
  assert.ok(offersOf(port,'court',b).includes(job))
  action(id,'track')
  assert.equal(b.track,id)
  here(world,p,target())
  action(id,'accept')
  assert.ok(b.open[id])
  tickJobs(world)
  const st=current().step,q=target()
  if(st.ship){
   p.travel=null
   Object.assign(p.ship,{x:q.x,z:q.z,hp:100,active:true,anchor:false})
   tickJobs(world)
   const foe=w.fleet.enemies.find(e=>e.contract?.id===id&&e.hp>0)
   assert.ok(foe,id)
   defeat(world,foe,p.ship,!!st.prize)
  }else{
   here(world,p,q)
   tickJobs(world)
   const foes=w.province.enemies.filter(e=>e.jobSpawn?.jobId===id)
   assert.equal(foes.length,st.n,id)
   for(const e of foes)world.marches.strike(e,p,e.hp)
  }
  if(current().step.do==='find'){here(world,p,target());action(id,'step')}
  assert.equal(current().step.who,job.giver)
  assert.ok(posted().who.includes(target().name))
  action(id,'step')
  assert.ok(!b.done[id],'no remote payout')
  const before=p.gold
  here(world,p,target())
  action(id,'step')
  assert.ok(b.done[id])
  assert.equal(p.gold,before+job.reward.gold)
  assert.ok(p.gold>gold)
  assert.equal(posted(),undefined)
  assert.equal(b.orders.cutwardens.standing,3)
  assert.equal(rankOf(p,'cutwardens'),1)
  action(id,'step')
  assert.equal(p.gold,before+job.reward.gold)
 }
})


test('The punt guards the snapper’s head only during the rescue',()=>{
 const world=new World(),p=world.add('punt','Punt'),id='bell.shell',x=-29760,z=360
 world.w.time=620
 p.jobs.orders={cutwardens:{standing:10,state:'joined'}}
 here(world,p,{x,z:z+7},{row:'punt'})
 const survey=()=>surveyDens(world.marches,[{...p.travel,id:p.id,hp:p.hp}])
 survey()
 const shell=world.marches.hunt.animals['den:vesksnapper/0']
 const hit=yaw=>hideDamage({...shell,yaw},{x,z:z-2},40,620,world.marches,true,'cut')
 assert.equal(hit(0),hit(Math.PI/2))
 p.jobs.open[id]={s:0,b:[]}
 survey()
 assert.ok(hit(0)<hit(Math.PI/2))
 delete p.jobs.open[id]
 survey()
 assert.equal(hit(0),hit(Math.PI/2))
})

test('The range guard counts only companions on the same job at the point',()=>{
 function camp(mode){
  const g=new World(),{w}=g,p=g.add('may','May'),b=g.add('ned','Ned'),id='bell.sight'
  w.clans=[{id:++w.serial,name:'Watch',lead:p.id,with:[p.id,b.id],asked:[]}]
  for(const q of [p,b]){
   here(g,q,{x:-28034,z:791})
   q.jobs.orders={cutwardens:{standing:2,state:'joined'}}
   if(q===p||mode!=='absent')q.jobs.open[id]={s:q===b&&mode==='late'?0:1,b:[]}
  }
  tickJobs(g)
  return w.province.enemies.filter(e=>e.jobSpawn?.jobId===id).map(e=>e.hp)
 }
 const one=camp('absent'),two=camp('joined')
 assert.equal(one.length,3)
 assert.deepEqual(one,camp('late'))
 assert.equal(two.length,one.length)
 assert.ok(two.every((hp,i)=>hp>one[i]&&hp<2*one[i]))
})

test('Barrow-hound leaves the light, circles the first bearing and warns before pouncing',()=>{
 const game=new World(),p=game.add('hound','Hunter'),{w}=game
 w.time=1600
 p.district='';p.safe=0;p.atYard=false
 p.jobs.orders={cutwardens:{state:'joined',standing:4}}
 const id=act[4]
 p.jobs.open[id]={s:1,b:[],n:0}
 const at=stepTarget(readJob(id,p.jobs),w.time,w,p.id)
 here(game,p,{x:at.x,z:at.z+5})
 let side=0,behind=false,tell=false
 for(let i=0;i<70;i++){
  game.tick()
  const dog=w.province.tracks['den:barrowhound/0']
  if(!dog)continue
  side=Math.max(side,Math.abs(dog.x-at.x))
  if(dog.z>at.z+10)behind=true
  if(dog.wind>w.time){tell=true;assert.equal(dog.move,'leap');break}
 }
 assert.ok(side>4&&behind&&tell,JSON.stringify({side,behind,tell}))
})

test('Burritt Island · walk between the two slips, with water or ice beside both rescues',()=>{
 const world=new World(),{w,atlas}=world
 for(const month of [1,7]){
  w.yearStart=yearStartFor(w.time,month,19)
  checkIce(world)
  for(const [start,end,sign] of [[-82,103,1],[103,-82,-1]]){
   const q={...toWorld(fort,0,start),yaw:0,pitch:0,steps:0}
   q.y=siteFloor(q.x,q.z,3)
   for(let z=start;z*sign<=end*sign;z+=.16*sign){
    const {x,z:v}=toWorld(fort,0,z)
    assert.ok(walkable(atlas,q,x,v,w.province)&&!q.swim,'blocked at '+z)
   }
  }
  for(const [u,v] of [[-5,-74],[4,88],[0,-90],[0,110]]){
   const {x,z}=toWorld(fort,u,v)
   assert.equal(bearingIce(atlas,x,z),month===1)
   assert.ok(atlas.height(x,z)<(Math.abs(v)>=90?-3:-1.65))
  }
 }
})
