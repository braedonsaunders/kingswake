import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readdirSync,writeFileSync,existsSync,readFileSync,statSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {lake} from './gamesServer.js'
import {buildStart,starts} from '../server/starts.js'
import {readSave} from '../server/readSave.js'
import {World} from '../server/world.js'
import {calendar} from '../shared/season.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {range} from '../shared/navy.js'
import {seaPrizes,prizeOffer} from '../shared/seaPrizes.js'
import {manages} from '../shared/stores.js'
import {dens} from '../shared/greatBeasts.js'
import {spellBook,learned} from '../shared/spells.js'
import {castLane} from '../shared/angling.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
function folder(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-game-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 return dir
}
for(const point of starts.values())test('two players · '+point.id,t=>{
 assert.ok(existsSync('public/games/'+point.picture+'.webp'))
 const file=join(folder(t),'lake.json'),from=buildStart(point,people)
 writeFileSync(file,JSON.stringify(from.save()))
 const world=new World(readSave(file)),{w}=world
 const crew=people.map(({key,name})=>world.add(key,name))
 for(const p of crew)assert.equal(p.gold,point.gold,point.id)
 assert.equal(calendar(w).month,point.month||7)
 const [a,b]=crew.map(p=>p.travel||p.ship)
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.5)
 for(const p of crew){
  const q=p.travel||p.ship
  assert.ok(Number.isFinite(q.x+q.z))
  const entry=readJob(p.jobs.track,p.jobs)
  if(point.id==='powder')assert.ok(entry.offer&&entry.job.giver==='powder.rusk')
  else if(point.id==='proof')assert.ok(entry.offer&&entry.job.giver==='elm.tern')
  else assert.ok(entry?.step,p.jobs.track)
  const at=stepTarget(entry,w.time,w,p.id)
  assert.ok(at&&Number.isFinite(at.x+at.z),p.jobs.track)
  if(point.opening)assert.ok(p.shipless)
  if(point.order){
   assert.equal(p.jobs.orders[point.order].standing,point.index)
   assert.ok(range(q,at)<45)
  }
  if(point.place&&point.tier)assert.ok(range(q,at)<16||point.id==='blockade'&&p.ship.ensign==='elf')
  if(point.id==='auction')assert.ok(p.auction&&p.ship.hull==='skiff')
  if(dens[point.id])assert.ok(range(q,point.id==='frostking'?w.province.barrow:at)<45)
  if(point.captain){
   const enemy=w.fleet.enemies.find(e=>e.hunt===point.captain.id&&!e.post)
   assert.ok(p.ship.active&&enemy&&range(q,enemy)<310)
   assert.equal(p.ship.hull,point.hull)
   if(seaPrizes[point.captain.id])assert.equal(prizeOffer(w.fleet,p.ship,w.time)?.id,enemy.id,point.id)
  }
  if(point.id==='fleet')assert.equal(p.ships.filter(s=>s.escort===p.id&&s.officers.captain).length,4)
  if(point.id==='airship')assert.ok(p.ship.lowerFurniture.some(f=>f.kind==='cot')&&p.ship.furniture.some(f=>f.kind==='chart'))
  if(point.id==='master'){
   assert.ok(Object.keys(spellBook).every(k=>learned(p,k)))
   assert.ok(Object.values(dens).every(h=>!h.gift||p.gifts[h.gift]))
  }
  if(point.id==='raid'||point.id==='builder'){
   const v=w.province,h=v.holds[0]
   assert.ok(manages(h,p))
   if(point.id==='builder')assert.ok(v.shafts[0].hoist&&v.mineRails[0].length>10&&h.grade===5)
   else assert.ok(v.hearths[h.id].folk.length>=5)
  }
  if(['together','apart'].includes(point.id))assert.equal(w.fleet.battle.hands[p.id].side,point.id==='apart'?crew.indexOf(p):0)
  if(point.id==='ice'){
   assert.equal(p.worn.body,'furCoat')
   assert.ok(castLane(world.atlas,q,1).ice)
   assert.ok(Object.values(w.province.vehicles).some(v=>v.hut?.bolted))
   assert.ok(crew[0].ship.winterCamp)
  }
 }
 for(let i=0;i<100;i++)world.tick()
 // Reading the opening instruction should not cost either player the hail.
 if(point.captain){
  const enemy=w.fleet.enemies.find(e=>e.hunt===point.captain.id&&!e.post)
  for(const p of crew){
   assert.ok(enemy&&range(p.ship,enemy)<310,point.id)
   if(seaPrizes[point.captain.id])assert.equal(prizeOffer(w.fleet,p.ship,w.time)?.id,enemy.id,point.id)
  }
 }
 for(let i=100;i<600;i++)world.tick()
})

test('the main lake is public, only a link admits a guest, chat and time stay in their game',async t=>{
 const {dir,enter,metrics,playing}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 const first=await b.back('main')
 assert.equal(first.welcome.game.id,'main')
 const {id}=await a.games({op:'create',name:'Oars',point:'january'})
 assert.equal((await b.games()).games.length,1)
 assert.equal((await b.back(id)).welcome.text,'This game is private.')
 const host=await a.back(id),g=host.welcome.game
 assert.equal(g.date.month,1)
 assert.ok(g.owner&&!g.testing&&g.invite!==id)
 const friend=await b.back(g.invite)
 assert.equal(friend.welcome.game.owner,false)
 assert.equal(await playing(),3)
 await first.leave()
 assert.equal(await b.last(),id)
 const said=friend.wait('say')
 host.send({type:'soar',op:'god'})
 host.send({type:'say',game:'main',text:'On the ice'})
 assert.equal((await said).text,'On the ice')
 await host.leave();await friend.leave()
 const main=await b.back()
 assert.equal(main.welcome.said.length,0)
 const count=(await metrics())[id].tick.n
 for(let i=0;i<4;i++)await main.wait('state')
 assert.equal((await metrics())[id].tick.n,count)
 const returned=await b.back(id)
 assert.equal(returned.welcome.id,friend.welcome.id)
 assert.ok(!returned.welcome.fresh&&!returned.welcome.players.some(p=>p.god))
 assert.ok(existsSync(join(dir,'games',id,'lake.json')))
 assert.ok(existsSync(join(dir,'lake.json')))
})
test('public games, four open and twenty stored',async t=>{
 const {enter}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 for(let i=0;i<20;i++){
  const {id}=await a.games({op:'create',point:'july',name:'Game '+i,public:true})
  if(i<4)assert.equal((await b.back(id)).welcome.game.id,id)
  if(i===4)assert.match((await b.back(id)).welcome.text,/Four/)
 }
 assert.match((await a.games({op:'create',point:'july',name:'More'})).error,/20/)
})
test('a returning player can copy main privately without writing to it',async t=>{
 const {dir,enter}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 const request={op:'copy',id:'main',name:'A trial',public:true}
 assert.equal((await a.games()).games[0].copyMain,false)
 assert.ok((await a.games(request)).error)
 const first=await a.back(),second=await b.back()
 assert.equal(first.welcome.game.owner,false)
 assert.ok(second.welcome.game.copyMain)
 for(const op of ['rename','restart','delete','restore'])assert.ok((await a.games({...request,op})).error)
 const file=join(dir,'lake.json')
 // Wait for each departure's atomic rename before measuring the file.
 for(const player of [first,second]){
  const before=statSync(file).ino
  await player.leave()
  for(let i=0;i<100&&statSync(file).ino===before;i++)await wait(50)
  assert.notEqual(statSync(file).ino,before)
 }
 const original=readFileSync(file),stamp=statSync(file)
 assert.ok((await a.games()).games[0].copyMain)
 const {id}=await a.games(request)
 assert.ok(id&&id!=='main')
 assert.equal(await a.last(),'main')
 assert.equal((await b.games()).games.length,1)
 assert.equal((await b.back(id)).welcome.text,'This game is private.')
 const saved=readSave(join(dir,'games',id,'lake.json'))
 assert.deepEqual(saved.people,JSON.parse(original).people)
 const host=await a.back(id),friend=await b.back(host.welcome.game.invite)
 assert.ok(host.welcome.game.owner&&!host.welcome.game.public)
 assert.equal(host.welcome.id,first.welcome.id)
 assert.equal(friend.welcome.id,second.welcome.id)
 assert.ok(!host.welcome.fresh&&!friend.welcome.fresh)
 assert.deepEqual(await a.games({op:'restart',id}),{})
 assert.equal(statSync(file).ino,stamp.ino)
 assert.equal(statSync(file).mtimeMs,stamp.mtimeMs)
 assert.ok(original.equals(readFileSync(file)))
})
test('only the owner may rename, copy, restart, delete or restore a separate game',async t=>{
 const {enter}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 const {id}=await a.games({op:'create',name:'Old',point:'july',public:true})
 const host=await a.back(id),friend=await b.back(id)
 for(const op of ['rename','copy','restart','delete','restore']){
  assert.ok((await b.games({op,id,name:'Other'})).error)
  assert.ok((await a.games({op,id:'main',name:'Other'})).error)
 }
 const renamed=friend.wait('renamed')
 await a.games({op:'rename',id,name:'New'})
 assert.equal((await renamed).name,'New')
 const said=host.wait('say')
 friend.send({type:'say',text:'Before'})
 await said
 const {id:copy}=await a.games({op:'copy',id,name:'Keep'})
 assert.ok(copy)
 assert.equal((await b.back(copy)).welcome.text,'This game is private.')
 const copied=await a.back(copy)
 assert.equal(copied.welcome.said[0].text,'Before')
 const restart=[host.wait('restart'),friend.wait('restart')]
 assert.deepEqual(await a.games({op:'restart',id}),{})
 await Promise.all(restart)
 const again=await a.back(id)
 assert.equal(again.welcome.game.name,'New')
 assert.ok(again.welcome.game.turn&&again.welcome.fresh)
 assert.deepEqual(again.welcome.said,[])
 const deleted=copied.wait('deleted')
 assert.deepEqual(await a.games({op:'delete',id:copy}),{})
 await deleted
 assert.equal((await a.back(copied.welcome.game.invite)).welcome.text,'This game is private.')
 assert.equal((await b.games()).deleted.length,0)
 assert.equal((await a.games()).deleted[0].id,copy)
 assert.deepEqual(await a.games({op:'restore',id:copy}),{})
 assert.equal((await a.back(copy)).welcome.said[0].text,'Before')
})

test('an unstamped private game or restart refuses entry without creating a replacement',async t=>{
 const {dir,enter,playing}=await lake(t)
 const a=await enter(people[0])
 for(const restart of [false,true]){
  const {id}=await a.games({op:'create',name:'Winter',point:'january'})
  const folder=join(dir,'games',id)
  let file='lake.json'
  if(restart){
   const host=await a.back(id)
   const closed=host.wait('restart')
   await a.games({op:'restart',id})
   await closed
   file=JSON.parse(readFileSync(join(dir,'games','index.json'))).games.find(g=>g.id===id).turn+'.json'
  }
  const original='{"unrecognised":true}'
  writeFileSync(join(folder,file),original)
  for(let i=0;i<2;i++){
   const {welcome}=await a.back(id)
   assert.equal(welcome.type,'error')
   assert.match(welcome.text,/needs conversion/)
   assert.equal(await playing(),0)
  }
  assert.equal(readFileSync(join(folder,file),'utf8'),original)
  assert.deepEqual(readdirSync(folder).filter(f=>f.endsWith('.json')),[file])
 }
 assert.equal((await a.back('main')).welcome.game.id,'main')
})
