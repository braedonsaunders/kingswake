import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {guildAction,initGuilds} from '../server/guilds.js'
import {
 artisanIds,artisans,berth,beds,councilObjective,crossing,heirloom,imports,invitation,
 offer,patterns,portIds,project,receipt,regatta,season,stockpile,villagers,workOrder
} from '../shared/guilds.js'

function advance(game,seconds){
 for(let i=0;i<Math.round(seconds*10);i++)game.tick()
}
function act(g,p,op,id,fields={}){
 g.action(p,{type:'council',op,id,rev:g.w.council.rev,...fields})
}
function restore(g){return new World(JSON.parse(JSON.stringify(g.save())))}
function put(g,kind,x=13,z=28){
 const b={id:++g.w.serial,kind,x,z,r:0,y:g.t.height(x,z),done:true,paid:{}}
 g.w.builds.push(b)
 return b
}
function town(founder='boatwright'){
 const g=new World(),p=g.add('one','Ari'),b=g.add('two','Rowan')
 const {w}=g
 put(g,'cottage')
 Object.assign(p,{x:9,z:28,y:g.t.height(9,28)})
 g.action(p,{type:'guild',guild:founder})
 g.tick()
 return {g,w,c:w.council,p,b}
}
function plenty(w){
 Object.assign(w.stock,{wood:200,stone:200,ore:140,gold:200,food:110})
}
function travel(p,id){
 const {x,z}=berth(id)
 Object.assign(p,{x,z})
}
function pack(g,p,id,fine=false,ferry=false){
 travel(p,'home')
 act(g,p,'load',id,{fine,ferry})
 assert.equal(g.w.council.ports[id].cargo?.fine,fine)
}
function land(g,p,id,bounty=false){
 travel(p,'home')
 g.tick()
 travel(p,id)
 act(g,p,'deliver',id,{bounty})
 assert.equal(g.w.council.ports[id].cargo,null)
}

test('legacy saves, opening gates and the founder who sailed north',()=>{
 const g=new World(),p=g.add('one','Ari')
 const before=structuredClone(g.save())
 act(g,p,'hire','smith')
 act(g,p,'work','glass',{qty:1,task:'gather'})
 advance(g,0)
 assert.deepEqual(g.save(),before)
 assert.deepEqual(villagers(g.w),[])
 for(const id of ['boatwright','glass']){
  const {g,w}=town(id)
  const original=structuredClone(w.stock)
  delete w.council
  const old=restore(g)
  assert.equal(villagers(old.w)[0].name,artisans[id].name)
  assert.equal(villagers(old.w).length,1)
  const other=id==='glass'?'boatwright':'glass'
  assert.match(invitation(old.w,other).why,/beacon/)
  initGuilds(old)
  assert.deepEqual(old.w.stock,original)
  assert.deepEqual(old.w.council,restore(old).w.council)
 }
})

test('production holds stock up front, pays in shifts and refunds only unfinished goods once',()=>{
 const {g,w,p,b,c}=town()
 const send={type:'council',op:'work',id:'boatwright',task:'make',qty:3,rev:c.rev}
 const before=stockpile(w)
 g.action(p,send)
 assert.deepEqual(stockpile(w),before)
 Object.assign(w.stock,{wood:20,ore:4})
 g.action(p,send)
 g.action(b,send)
 act(g,p,'work','boatwright',{task:'gather',qty:1})
 const m=c.members.boatwright
 assert.deepEqual([w.stock.wood,w.stock.ore,m.job.remaining],[5,1,3])
 const dt=m.job.seconds
 advance(g,dt-.1)
 assert.equal(c.wares.keel,0)
 advance(g,.1)
 assert.equal(c.wares.keel,1)
 assert.equal(m.work,1)
 g.remove(p)
 g.remove(b)
 const next=restore(g)
 advance(next,dt*3)
 assert.deepEqual(next.save(),g.save(),'an empty world is frozen')
 const player=next.add('two','Rowan')
 advance(next,dt)
 act(next,player,'cancel','boatwright')
 act(next,player,'cancel','boatwright')
 advance(next,dt*2)
 const after=stockpile(next.w)
 assert.deepEqual([after.wood,after.ore,after.keel],[10,2,2])
 assert.equal(next.w.council.members.boatwright.work,2)
})

test('strict action shapes, snapshots and active membership protect shared supplies',()=>{
 const {g,p,w,c}=town()
 plenty(w)
 w.trades=1
 const before=structuredClone(g.save())
 for(const id of ['__proto__','constructor','toString',{},null,[],['boatwright'],{toString:null}]){
  for(const op of ['hire','import','equip','work','aid','deliver','load','oath','train'])
   act(g,p,op,id,{task:'make',qty:1,item:'pane',bounty:false,fine:false,ferry:false})
  act(g,p,'work','boatwright',{task:id,qty:3})
  act(g,p,'import','north',{item:id})
 }
 for(const qty of [0,2,4,1.1,Infinity,NaN,'1',true,null,[],{},-3])act(g,p,'work','boatwright',{task:'make',qty})
 for(const field of [null,0,1,'true',{},[]]){
  act(g,p,'load','north',{fine:field,ferry:false})
  act(g,p,'load','north',{fine:false,ferry:field})
 }
 for(const rev of ['0',-1,1,undefined,null])act(g,p,'hire','fisher',{rev})
 act(g,p,'cancel','boatwright')
 act(g,p,'work','boatwright',{task:'joint',qty:1})
 act(g,p,'import','north',{item:'gold'})
 act(g,p,'load','north',{fine:false,ferry:true})
 act(g,p,'load','north',{fine:true,ferry:false})
 act(g,p,'craft','boatwright')
 act(g,p,'race')
 act(g,p,'ring')
 g.remove(p)
 guildAction(g,p,{type:'council',op:'hire',id:'fisher',rev:c.rev})
 assert.deepEqual(g.save(),before)
})

test('freight is a physical delivery with a fixed price, optional premium, late fee in pennants only and shared credit',()=>{
 const {g,w,c,p,b}=town()
 plenty(w)
 act(g,p,'load','north',{fine:false,ferry:false})
 assert.ok(!c.ports.north.cargo)
 w.trades=1
 w.route=true
 c.stage=1
 const offer1=offer(w,'north'),original=stockpile(w)
 c.wares.pitch=1
 pack(g,p,'north',true)
 const f=c.ports.north,price=f.cargo.reward.gold
 assert.equal(price,offer1.reward.gold+offer1.extra)
 assert.equal(c.wares.pitch,0)
 assert.equal(w.stock.wood,original.wood-offer1.cost.wood)
 act(g,b,'deliver','north',{bounty:false})
 assert.equal(c.sales,0)
 act(g,b,'unload','north')
 assert.ok(f.cargo)
 act(g,p,'unload','north')
 assert.equal(c.wares.pitch,1)
 assert.equal(w.stock.wood,original.wood)
 pack(g,p,'north',true)
 travel(b,'north')
 act(g,b,'deliver','north',{bounty:false})
 assert.equal(c.sales,0,'a friend camped at the buyer cannot teleport cargo')
 travel(b,'home')
 g.tick()
 put(g,'keep',0,46)
 assert.equal(receipt(w,'north',false).reward.gold,price)
 assert.equal(councilObjective(w)[2].z,berth('north').z)
 land(g,b,'north')
 act(g,b,'deliver','north',{bounty:false})
 assert.equal(w.stock.gold,original.gold+price)
 assert.deepEqual([c.sales,f.sales,f.trust,c.score,c.red],[1,1,2,2,1])
 assert.notEqual(offer(w,'north').name,offer1.name)
 pack(g,p,'north')
 travel(b,'home')
 g.tick()
 const end=f.cargo.end
 w.time=end
 assert.equal(receipt(w,'north',false).late,false)
 const saved=restore(g),back=saved.add('two','Rowan')
 saved.w.time=end+.1
 const earned=receipt(saved.w,'north',false)
 assert.equal(earned.late,true)
 land(saved,back,'north')
 assert.equal(saved.w.stock.gold,w.stock.gold+earned.reward.gold)
 assert.deepEqual([saved.w.council.score,saved.w.council.red],[2,3])
})

test('gifts, competing buyers, oath protection and exclusive treaties affect production and prices',()=>{
 const {g,w,p,b,c}=town()
 plenty(w)
 w.trades=1
 act(g,p,'hire','fisher')
 const m=c.members.fisher
 assert.ok(m)
 assert.equal(beds(w),2)
 act(g,p,'hire','forester')
 assert.ok(!c.members.forester)
 const slow=workOrder(w,'fisher','make',1)
 act(g,p,'aid','bell')
 act(g,p,'aid','bell')
 act(g,p,'aid','bell')
 assert.deepEqual([c.ports.bell.trust,m.loyalty],[2,3])
 assert.ok(workOrder(w,'fisher','make',1).seconds<slow.seconds)
 act(g,p,'treaty','bell')
 assert.equal(c.ally,'')
 pack(g,p,'bell')
 land(g,b,'bell')
 act(g,p,'treaty','bell')
 assert.equal(c.ally,'bell')
 assert.equal(imports(w,b,'bell','barrel').cost.gold,7)
 assert.equal(imports(w,p,'bell','barrel').cost.gold,10)
 act(g,p,'work','fisher',{task:'make',qty:1})
 assert.equal(m.job.reward.food,2)
 pack(g,p,'north')
 land(g,b,'north',true)
 assert.deepEqual([c.ports.bell.trust,m.loyalty,c.ally],[3,2,'bell'])
 act(g,p,'oath','fisher')
 assert.equal(m.sworn,true)
 for(let i=0;i<2;i++){pack(g,p,'north');land(g,b,'north',true)}
 assert.deepEqual([m.loyalty,c.ally],[2,''])
 const food=w.stock.food
 advance(g,m.job.seconds)
 assert.equal(w.stock.food,food+2,'already paid job keeps its terms')
 assert.equal(workOrder(w,'fisher','make',1).reward.food,undefined)
})

test('a four-run season rewards fine deliveries, changes demand and honors a ferry booked earlier',()=>{
 const {g,p,b,w,c}=town('glass')
 plenty(w)
 w.trades=1
 c.stage=3
 Object.assign(c.wares,{keel:4,barrel:4,pane:4,chain:4,pitch:4})
 const initial=season(w)
 for(const id of ['wick','bell','wick']){
  pack(g,p,id,true)
  land(g,b,id)
 }
 assert.deepEqual([c.score,c.red],[6,3])
 const q=crossing(w,p,'north',false,true)
 pack(g,p,'north',false,true)
 const before=w.stock.gold
 act(g,p,'unload','north')
 assert.ok(c.ports.north.cargo)
 advance(g,q.seconds-.1)
 assert.equal(c.sales,3)
 advance(g,.1)
 assert.deepEqual([c.sales,c.score,c.red,c.wins],[4,0,0,1])
 assert.equal(c.ports.north.trust,1)
 assert.equal(w.stock.gold,before+q.reward.gold+12)
 assert.notEqual(season(w).boom,initial.boom)
 assert.equal(c.ports.north.cargo,null)
 advance(g,q.seconds)
 assert.equal(c.sales,4)
})

test('a complete solo charter, from first shift through the beacon to a competitive relay with a second captain',()=>{
 const {g,w,c,p,b}=town()
 plenty(w)
 const m=c.members.boatwright
 function fund(stage){
  assert.equal(project(w).why,'')
  act(g,p,'fund')
  assert.equal(c.stage,stage)
 }
 act(g,p,'fund')
 assert.equal(c.stage,0)
 act(g,p,'work','boatwright',{task:'make',qty:3})
 advance(g,m.job.seconds*3)
 fund(1)
 act(g,p,'hire','fisher')
 act(g,p,'work','fisher',{task:'make',qty:3})
 put(g,'deck',20,28)
 w.trades=1
 fund(2)
 act(g,p,'train','boatwright')
 assert.equal(m.level,2)
 act(g,p,'work','boatwright',{task:'make',qty:3})
 advance(g,54)
 assert.equal(m.work,6)
 act(g,p,'oath','boatwright')
 assert.equal(m.sworn,true)
 act(g,p,'train','boatwright')
 assert.equal(m.level,2,'masterwork waits for night ferry')
 for(const id of [...portIds,...portIds]){
  pack(g,p,id)
  land(g,p,id)
 }
 act(g,p,'fund')
 assert.equal(c.stage,2,'the ferry depends on the real beacon')
 put(g,'beacon',-13,28)
 Object.assign(p,{x:-9,z:28})
 w.secured=true
 g.action(p,{type:'craft',kind:'glass'})
 g.action(p,{type:'light'})
 assert.ok(w.lit)
 fund(3)
 act(g,p,'train','boatwright')
 assert.equal(m.level,3)
 assert.equal(workOrder(w,'boatwright','make',1).reward.keel,2)
 put(g,'smithy',0,46)
 put(g,'cottage',25,30)
 for(const id of ['glass','forester','smith']){
  act(g,p,'hire',id)
  act(g,p,'work',id,{task:'make',qty:3})
 }
 assert.equal(villagers(w).length,5)
 advance(g,60)
 fund(4)
 for(const id of artisanIds){
  act(g,p,'work',id,{task:'make',qty:3})
 }
 advance(g,60)
 fund(5)
 assert.equal(project(w),null)
 act(g,p,'train','glass')
 p.skills.mining=3
 Object.assign(p,{x:9,z:28})
 const glass=c.wares.pane
 act(g,p,'craft','glass')
 assert.equal(c.wares.pane,glass+1)
 const route=regatta(w)
 travel(p,'home')
 act(g,p,'race')
 assert.ok(c.race)
 act(g,p,'ring')
 assert.equal(c.race.leg,0,'out of order')
 assert.equal(councilObjective(w)[2].name,berth(route.order[0]).name)
 const gold=w.stock.gold
 for(const [i,id] of route.order.entries()){
  const crew=i%2===1?b:p
  travel(i%2===1?p:b,id) // wait for the signal from the incoming captain
  travel(crew,id)
  w.time+=10
  act(g,crew,'ring')
 }
 assert.deepEqual([c.race,c.runs,c.medals,c.best[0]],[null,1,1,40])
 assert.equal(w.stock.gold,gold+route.reward.gold+18)
 assert.notEqual(regatta(w).name,route.name)
 act(g,p,'ring')
 assert.equal(c.runs,1)
 assert.deepEqual(c,restore(g).w.council)
})

test('the regatta requires the previous signal, even after disconnecting',()=>{
 const {g,w,p,b,c}=town()
 c.stage=5
 Object.assign(c.wares,regatta(w).cost)
 travel(p,'home')
 travel(b,'north')
 act(g,p,'race')
 act(g,b,'ring')
 assert.equal(c.race.leg,0,'waiting at the destination does not win a leg')
 assert.equal(councilObjective(w,b)[2].name,berth('home').name)
 travel(p,'north')
 act(g,p,'ring')
 assert.equal(c.race.leg,1)
 assert.equal(councilObjective(w,b)[2].name,berth('wick').name)
 g.remove(p)
 const next=restore(g),runner=next.add('two','Rowan')
 travel(runner,'wick')
 act(next,runner,'ring')
 const other=next.add('one','Ari')
 travel(other,'bell')
 act(next,other,'ring')
 assert.equal(next.w.council.race.leg,2,'a previous signal cannot be reused')
 travel(other,'wick')
 next.tick()
 travel(other,'bell')
 act(next,other,'ring')
 assert.equal(next.w.council.race.leg,3)
})

test('a seasonal letter belongs to the town and has one binding choice',()=>{
 const {g,p,b,w,c}=town()
 plenty(w)
 act(g,p,'letter',undefined,{choice:1})
 assert.equal(c.letter,null)
 c.stage=w.trades=1
 for(const choice of [null,true,[],2,-1,'1',1.5])act(g,b,'letter',undefined,{choice})
 const before=structuredClone(w.stock)
 act(g,p,'letter',undefined,{choice:0})
 act(g,b,'letter',undefined,{choice:1})
 assert.deepEqual([c.letter,c.ports.north.trust,c.score,c.red],[0,1,1,0])
 assert.deepEqual(w.stock,{...before,wood:before.wood-6,food:before.food+3})
 for(const id of ['north','bell','wick','north']){
  pack(g,p,id)
  land(g,p,id)
 }
 assert.equal(c.letter,null)
 act(g,p,'letter',undefined,{choice:0})
 assert.equal(c.letter,null,'no salt fish')
 c.wares.barrel=1
 act(g,p,'letter',undefined,{choice:0})
 assert.equal(c.wares.barrel,0)
 assert.equal(c.ports.wick.trust,3)
})

test('a sworn keeper covers a shortage, leaves paid work alone and respects the cap',()=>{
 const {g,p,w,c}=town()
 c.stage=2
 act(g,p,'keep','boatwright')
 assert.equal(c.keeper,'')
 plenty(w)
 put(g,'deck',16,28)
 act(g,p,'oath','boatwright')
 act(g,p,'keep','boatwright')
 assert.equal(c.keeper,'boatwright')
 w.stock.wood=20
 act(g,p,'work','boatwright',{task:'make',qty:3})
 advance(g,36)
 assert.equal(w.stock.wood,5,'nothing extra during paid work')
 advance(g,125)
 assert.equal(w.stock.wood,23)
 advance(g,85)
 assert.equal(w.stock.wood,24)
 assert.equal(c.members.boatwright.work,3)
 act(g,p,'keep','boatwright')
 w.stock.wood=0
 advance(g,50)
 assert.equal(w.stock.wood,0)
})

test('personal patterns require training, consume real materials, apply once and never borrow a partner’s ranks',()=>{
 const {g,p,b,w,c}=town('glass')
 plenty(w)
 c.stage=3
 put(g,'cottage',-13,28)
 put(g,'smithy',0,42)
 w.lit=true
 w.trades=1
 c.ports.north.trust=3
 for(const key of artisanIds){
  if(!c.members[key])act(g,p,'hire',key)
  c.members[key].level=2
  c.wares[artisans[key].ware]=12
 }
 for(const key of Object.keys(patterns)){
  assert.ok(heirloom(w,p,key).why)
  p.skills[key]=3
  const {cost,why}=heirloom(w,p,key)
  assert.equal(why,'')
  const before=stockpile(w)
  act(g,p,'equip',key)
  act(g,p,'equip',key)
  const after=stockpile(w)
  for(const k in cost)assert.equal(after[k],before[k]-cost[k])
  assert.equal(p.council.tool,key)
  assert.equal(b.council,undefined)
 }
 const before=stockpile(w)
 for(const k of ['logging','mining','fighting','sailing']){
  act(g,p,'equip',k)
  b.skills[k]+=12
  p.skills[k]+=3
  g.tick()
  g.tick()
 }
 assert.deepEqual(stockpile(w),{...before,wood:before.wood+12,ore:before.ore+1,gold:before.gold+12,food:before.food+1})
 const saved=restore(g),back=saved.add('one','Ari')
 saved.tick()
 assert.equal(saved.w.stock.food,w.stock.food)
 back.skills.sailing++
 saved.tick()
 assert.equal(saved.w.stock.food,w.stock.food+1)
})

test('jetty work and the long square pay exactly one unit per action, skipping unaffordable plans',()=>{
 const {g,w,p,b,c}=town()
 c.stage=3
 c.members.boatwright.level=2
 c.wares.keel=2
 c.wares.pane=1
 p.skills.building=3
 w.stock.gold=9
 act(g,p,'equip','building')
 assert.equal(p.council.tool,'building')
 for(const [kind,owner] of [['wall',p.id],['deck',b.id],['deck',p.id]]){
  const plan=put(g,kind)
  Object.assign(plan,{done:false,total:3,count:0,owner})
 }
 const [,wall,deck,mine]=w.builds
 w.stock.wood=5
 advance(g,.4)
 assert.deepEqual([wall.count,deck.count,mine.count,w.stock.wood],[0,0,1,4])
 advance(g,.5)
 assert.deepEqual([wall.count,deck.count,mine.count,w.stock.wood],[0,2,3,0])
})

test('clearing a hostile approach raises freight prices only on its own route',()=>{
 const {w}=town()
 const old=portIds.map(id=>offer(w,id).reward.gold)
 w.encounters={cinder:{cleared:true},thorn:{cleared:false}}
 assert.deepEqual(portIds.map(id=>offer(w,id).reward.gold),[old[0],old[1]+2,old[2]])
})

test('the Silver Circuit can be sailed all the way around the uncut ridge without leaving a skiff',()=>{
 const {g,w,c,p}=town()
 c.stage=5
 w.lit=true
 w.trades=1
 Object.assign(c.wares,regatta(w).cost)
 const iron=offer(w,'north').reward.ore||0
 // Board at the installed launch. Each move advances one 100ms world step
 // at a conservative eight metres/second, including turns at the headlands.
 Object.assign(p,{x:0,z:14,y:g.t.height(0,14)})
 g.action(p,{type:'boat'})
 assert.ok(p.boat)
 const row=(x,z)=>{
  const a=p.x,b=p.z
  const steps=Math.ceil(Math.hypot(x-a,z-b)/.8)
  for(let i=1;i<=steps;i++){
   g.action(p,{type:'pose',x:a+(x-a)*i/steps,z:b+(z-b)*i/steps,
    y:0,yaw:Math.atan2(x-a,b-z),pitch:0,tool:'axe'})
   g.tick()
  }
  assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'keel blocked on the way to '+x+','+z)
 }
 function ring(){
  assert.match(councilObjective(w,p)[1],/now/)
  act(g,p,'ring')
 }
 act(g,p,'race')
 row(0,10);row(43,10);row(43,-10);row(0,-10);row(0,-23)
 ring()
 row(0,-10);row(49,-10)
 ring()
 row(-46,-10);row(-46,6);row(-55,6);row(-55,7.5)
 ring()
 row(-55,6);row(-46,6);row(-46,10);row(0,10)
 ring()
 assert.equal(w.route,false)
 assert.equal(c.runs,1)
 assert.equal(c.medals,1)
 assert.equal(c.colors[0],true)
 assert.equal(offer(w,'north').reward.ore,iron+2)
 assert.ok(c.best[0]>35&&c.best[0]<85)
})

test('returning regattas keep the best times and award each route advantage only on a winning run',()=>{
 const {g,w,p,c}=town()
 c.stage=5
 w.trades=1
 plenty(w)
 for(const key in c.wares)c.wares[key]=30
 const original=crossing(w,p,'wick',false,true).seconds
 function run(seconds){
  travel(p,'home')
  const r=regatta(w)
  act(g,p,'race')
  for(const id of r.order){
   w.time+=seconds/4
   travel(p,id)
   act(g,p,'ring')
  }
  assert.equal(c.race,null)
 }
 run(120)
 assert.ok(!c.colors[0])
 run(60)
 assert.equal(crossing(w,p,'wick',false,true).seconds,original-12)
 run(50)
 assert.ok(c.colors[2])
 run(70)
 assert.equal(c.best[0],70)
 run(64)
 assert.equal(c.best[1],60)
 assert.equal(crossing(w,p,'wick',false,true).seconds,original-12)
 const before=c.wares.chain
 for(const k of ['north','north','bell','bell']){
  pack(g,p,k,true)
  land(g,p,k)
 }
 assert.equal(c.wins,1)
 assert.equal(c.wares.chain,before+1)
 assert.deepEqual(restore(g).w.council,c)
})
