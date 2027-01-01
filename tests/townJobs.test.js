import test from 'node:test'
import assert from 'node:assert/strict'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {createJobs} from '../src/jobs.js'
import library from '../src/library.js'
import {portFinds} from '../shared/dives.js'
import {World} from './sailors.js'
import {dens} from '../shared/greatBeasts.js'
import {tickJobs} from '../server/jobs.js'
import {keepsakes} from '../shared/trades.js'
import {townJobs} from '../shared/townJobs.js'
import {readJob,emptyJobs,allBranches,stepTarget,optionBlock} from '../shared/jobs.js'

for(const pair of [false,true])test('every town path at its speakers and landmarks '+(pair?'with a friend':'alone'),async t=>{
 t.mock.timers.enable({apis:['setInterval']})
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 const friend=pair&&world.add('b','Kit')
 if(pair){p.kin=[friend.id];friend.kin=[p.id]}
 w.time=600
 for(const port of world.atlas.ports)attend(district(world.atlas,port),w.time)
 let mark
 const g={p,w,get walker(){return p.travel}}
 const ui=createJobs(g,{chart:()=>world.atlas,converse:(_,o)=>{mark=o},resume(){},
  send:(type,data)=>world.action(p,{type,...data})})
 for(const {id,requires} of townJobs)for(const path of allBranches(readJob(id).job)){
  w.salvage={a:1,b:1,c:1}
  const book=p.jobs=emptyJobs()
  for(const pre of requires||[])book.done[pre]=1
  if(pair)friend.jobs=structuredClone(book)
  const play=async (e,choice)=>{
   mark=null
   const who=e.offer?e.job.giver:e.step.who||e.step.to
   if(who){
    const [town,role]=who.split('.')
    const talk=ui.conversations(town,role).find(o=>o.job.id===id)
    assert.ok(talk,id+' '+who)
    await talk.run()
   }else{
    const item=ui.offer()
    assert.ok(item,id+' '+e.step.site)
    await item.go()
   }
   const c=mark.talk.nodes.first.choices[choice??0]
   assert.ok(!c.why,id+' '+c.why)
   const rev=book.rev
   mark.pick(c)
   assert.ok(book.rev>rev,id+' '+c.say)
   t.mock.timers.tick(51)
  }
  world.action(p,{type:'job',op:'track',id,rev:book.rev})
  const visit=e=>{
   let t=stepTarget(e,w.time,w,p.id)
   if(t?.dive){
    const {x,z}=t,site=portFinds.find(o=>o.x===x&&o.z===z)
    assert.equal(ui.pin().x,x)
    const y=world.atlas.height(x,z)+.1
    p.travel={x,z,y,depth:-.59-y,swim:true}
    world.action(p,{type:'dive',id:site.id})
    assert.equal(w.salvage[site.id],p.name)
    t=stepTarget(e,w.time,w,p.id)
    assert.ok(!t.dive)
   }
   assert.ok(Number.isFinite(t?.x+t?.z),id)
   assert.deepEqual(ui.pin(),{x:t.x,z:t.z,name:e.job.title,job:true},id)
   p.travel={x:t.x,z:t.z,y:world.atlas.height(t.x,t.z),steps:80,yaw:0,pitch:0}
   if(pair)friend.travel={...p.travel}
  }
  visit(readJob(id,book))
  await play(readJob(id,book))
  assert.ok(book.open[id],id)
  if(pair){
   world.action(friend,{type:'job',op:'join',id,rev:friend.jobs.rev})
   assert.ok(friend.jobs.open[id],id)
  }
  const choices=path.values()
  for(let i=0;i<20&&book.open[id];i++){
   const entry=readJob(id,book)
   if(['find','ask','carry','bring','mend'].includes(entry.step.do)){
    visit(entry)
    Object.assign(p.goods,{wood:6,peg:4,bar:2,oil:2,cloth:2,stone:4,leather:2})
    await play(entry)
    continue
   }
   if(entry.step.do==='slay'){
    visit(entry)
    p.gifts={[dens[entry.step.beast].gift]:{at:w.time}}
    tickJobs(world)
    continue
   }
   const choice=choices.next().value
   const e=readJob(id,book),opt=e.step.options[choice]
   visit(e)
   const site=e.step.site
   if(site?.endsWith('.road'))w.province.encounters['road-'+site.split('.')[0]]={cleared:true}
   p.tool=['climb','hands'].includes(opt.need)?'hands':opt.need||'hands'
   if(opt.need?.startsWith('road-'))w.province.encounters[opt.need]={cleared:true}
   if(opt.need==='stars')book.done['town-star']=1
   p.food=25;p.justice={record:1}
   p.skills.sailing=3;p.ship.victories++;p.skills.logging++;p.skills.mining++;p.angling.landed++;p.angling.released++
   p.gold=100;Object.assign(p.goods,{food:4,wood:4,bar:1,stone:5,ore:2,ink:1,stave:1,leather:2,cloth:2,oil:2,peg:4,fish:2})
   assert.equal(optionBlock(w,p,e,opt),'',id+' '+opt.say)
   const bonus=e.job.together
   const old={...p.goods},theirs={...friend?.goods}
   await play(e,choice)
   if(bonus&&book.done[id]){
    const reward=readJob(id,book).reward
    for(const [k,n] of Object.entries(bonus)){
     const gain=(reward[k]||0)+(pair?n:0)
     assert.equal(p.goods[k]-(old[k]||0),gain,id)
     if(pair)assert.equal(friend.goods[k]-(theirs[k]||0),gain,id)
    }
   }
  }
  assert.ok(book.done[id],id)
  const result=readJob(id,book)
  assert.ok(result.after,id)
  if(pair)assert.deepEqual(friend.jobs.done[id],book.done[id],id)
  assert.ok(library.props[result.changes?.keep],id+' '+result.changes?.keep)
  const home=world.atlas.ports.find(o=>o.id===result.job._place)
  const shop=district(world.atlas,home).shops.find(l=>l.shop.keeps).shop
  assert.ok(keepsakes(w,shop).includes(w.province.jobs.changes[id]),id)
  assert.equal(w.province.jobs.changes[id].keep,result.changes.keep,id)
 }
})

test('town choices require the tool, the goods and a visit',()=>{
 const world=new World(),p=world.add('a','Rowan'),id='town-bowls',b=p.jobs
 const choose=i=>world.action(p,{type:'job',op:'step',id,choice:i,rev:b.rev})
 const visit=()=>Object.assign(p.travel,stepTarget(readJob(id,b),world.w.time,world.w,p.id))
 b.open[id]={s:1,b:[0]}
 p.travel.x+=400
 p.tool='lantern';choose(0);assert.equal(b.open[id].s,1)
 visit();p.tool='hands';choose(0);assert.equal(b.open[id].s,1)
 p.tool='lantern';choose(0);assert.equal(b.open[id].s,2)
 visit();p.goods.food=1;choose(1);assert.equal(b.open[id].s,2)
 p.goods.food=2;choose(1);assert.equal(p.goods.food,0)
 assert.equal(b.done[id].e,'A breakfast crew')
})

for(const old of [true,false])test('two open books survive 1200 ticks '+(old?'from the separate journal':'from the joined journal'),()=>{
 const game=new World()
 game.add('a','Rowan');game.add('b','Kit')
 const save=JSON.parse(JSON.stringify(game.save()))
 const b={base:{logging:2},n:0,b:[1],s:1}
 for(const p of Object.values(save.people)){
  p.jobs=emptyJobs()
  p.jobs.open['yellek-siding.turntable-wager']={s:3,b:[1],n:0}
  if(old)p.quests={open:{crown:{path:[1],base:b.base},veil:{path:[0],base:{released:12}}},done:{bowls:[0,1,0]},track:'crown',stays:['west']}
  else Object.assign(p.jobs,{open:{...p.jobs.open,crown:b,'town-veil':{s:0,n:0,b:[],base:{released:12}}},done:{'town-bowls':{b:[1,0]}},track:'crown',stays:['west']})
 }
 const world=new World(save)
 for(const k of ['a','b'])world.add(k,save.people[k].name)
 for(let i=0;i<1200;i++)world.tick(.05)
 for(const p of Object.values(new World(JSON.parse(JSON.stringify(world.save()))).people)){
  assert.deepEqual(p.jobs.open.crown,b)
  assert.equal(readJob('crown',p.jobs).step.who,'crown.market')
  assert.equal(readJob('town-veil',p.jobs).record.base.released,12)
  assert.equal(readJob('town-bowls',p.jobs).end,'Nine living names')
  assert.equal(readJob('yellek-siding.turntable-wager',p.jobs).step.good,'wood')
  assert.deepEqual(p.jobs.stays,['west'])
  assert.equal(p.jobs.track,'crown')
 }
})

test('a court answer survives on both copies of the old lake',()=>{
 const game=new World()
 for(const name of ['Lee','Kit'])game.add(name,name)
 const save=JSON.parse(JSON.stringify(game.save()))
 save.w.realm={tales:{oak:{choice:2},west:{choice:0,closed:true},thorn:{}}}
 for(const p of Object.values(save.people))p.realm={track:'oak'}
 const restored=new World(save)
 for(const p of Object.values(new World(JSON.parse(JSON.stringify(restored.save()))).people)){
  const b=p.jobs
  assert.equal(b.track,'letter-oak')
  assert.equal(readJob('letter-oak',b).step.who,'oak.local')
  assert.deepEqual(b.open['letter-oak'].b,[2])
  assert.equal(readJob('letter-thorn',b).step.who,'veil.local')
  assert.deepEqual(b.done['letter-west'].b,[0])
  assert.ok(!b.open['letter-west'])
 }
})

test('counter stamps, paid claims and the bell in the water survive a second save',()=>{
 const game=new World()
 game.add('a','Ena')
 const save=JSON.parse(JSON.stringify(game.save()))
 save.people.a.tales=['deux-boot','deux-shod','crown-short','deux-iron','deux-delivered','deux-votes',
  'fork-paid','glasshouse/parcels/first/3','glasshouse/hotel/first/1']
 const first=new World(save)
 const again=new World(JSON.parse(JSON.stringify(first.save())))
 const b=again.people.a.jobs
 assert.equal(readJob('crown-scale',b).step.who,'crown.market')
 assert.equal(readJob('deux-letter',b).step.who,'crown.court')
 assert.equal(readJob('deux-iron',b).step.who,'elm.court')
 assert.equal(readJob('deux-votes',b).step.to,'saint.court')
 assert.equal(readJob('saint-sun',b).step.site,'saint.baker')
 for(const id of ['fork-free','drift-bell','deux-boot']){
  assert.ok(b.done[id])
  assert.ok(again.w.province.jobs.changes[id].keep)
  assert.ok(!b.open[id])
 }
 assert.equal(again.w.province.jobs.changes['deux-boot'].keep,'tub')
 assert.equal(again.people.a.gold,game.people.a.gold)
})
