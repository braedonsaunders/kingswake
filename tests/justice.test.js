import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {marches} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {reaction,sentence,watches} from '../shared/justice.js'
import {justiceBlocked,wanted,jurisdiction} from '../server/justice.js'

function crew(){
 const events=[]
 const w=new World(null,m=>events.push(m)),p=w.add('one','Marin')
 const d=district(w.atlas,w.atlas.ports[0])
 shore(w,p,'land')
 return {w,p,d,v:w.w.province,events}
}
const shore=(w,p,op,args={})=>w.action(p,{type:'expedition',op,...args})
const law=(w,p,op,args={})=>w.action(p,{type:'justice',op,...args})
const tick=(w,n=1)=>{for(let i=0;i<n;i++)w.tick()}
function until(w,predicate,limit=120){
 for(let i=0;i<limit&&!predicate();i++)w.tick()
 assert.ok(predicate(),'condition did not occur within '+limit+' ticks')
}
function pose(w,p,tool,extra={}){
 const {x,z,yaw,pitch}=p.travel
 shore(w,p,'move',{x,z,yaw,pitch,tool,...extra})
}
const face=(q,t)=>Math.atan2(t.x-q.x,q.z-t.z)
function assault({w,p,d},tool='sword'){
 if(tool==='bow')p.gear.bow=true
 if(tool==='pistol'){p.gear.pistol=true;p.loaded={pistol:true}}
 Object.assign(p.travel,d.world(1.6,d.tip-5))
 pose(w,p,tool,{yaw:face(p.travel,d.emissary),pitch:tool==='pistol'?-.17:0})
 shore(w,p,'attack')
 tick(w,2)
 assert.equal(p.justice.charge,'assault')
 assert.equal(p.justice.level,2)
}
function restored(w){
 const next=new World(JSON.parse(JSON.stringify(w.save())))
 return [next,next.add('one','Marin')]
}

test('all 19 watches patrol solid streets, use local calls and spare ordinary tools',()=>{
 const {w,p,v}=crew()
 const calls=new Set(),ids=new Set()
 for(const port of w.atlas.ports){
  const d=district(w.atlas,port)
  p.travel={...d.spawn,steps:0,pitch:0}
  p.justice=null
  for(const k of ['axe','shovel','pick','hammer','lantern','hands']){
   pose(w,p,k,{guard:true,aim:true})
   tick(w,2)
   assert.equal(v.justice.alerts.length,0)
   assert.ok(!p.justice)
  }
  pose(w,p,'sword')
  tick(w,8)
  assert.equal(p.justice.line,watches[port.id].warning)
  assert.equal(v.justice.alerts[0].state,'wary')
  assert.equal(p.hp,100)
  calls.add(p.justice.line)
  for(const g of v.justice.guards){
   assert.equal(g.port,port.id)
   assert.ok(!ids.has(g.id)&&g.id<0)
   ids.add(g.id)
   assert.ok(!d.blocked(g.x,g.z)&&g.y>0)
  }
 }
 assert.ok(ids.size>=54)
 assert.equal(calls.size,19)
})

test('stowing cools a warning, brief swaps preserve heat and a fresh warning earns no instant hit',()=>{
 const {w,p,v}=crew()
 pose(w,p,'sword');tick(w,43)
 const before=p.justice.heat
 assert.equal(v.justice.alerts[0].state,'afraid')
 pose(w,p,'hands');tick(w)
 assert.equal(v.justice.alerts[0].state,'relief')
 pose(w,p,'sword');tick(w)
 assert.ok(p.justice.heat>before-.3)
 pose(w,p,'axe');tick(w,44)
 assert.equal(p.justice.heat,0)
 assert.equal(v.justice.alerts.length,0)
 pose(w,p,'sword');tick(w,109)
 assert.equal(p.justice.level,0)
 tick(w,2)
 assert.equal(p.justice.charge,'brandish')
 assert.equal(p.justice.level,1)
 assert.equal(p.hp,100)
 assert.ok(v.justice.guards.some(g=>g.target===p.id))
 tick(w,40)
 assert.equal(p.hp,100)
 pose(w,p,'hands');tick(w,8)
 assert.ok(v.justice.guards.every(g=>!g.wind))
 assert.equal(p.hp,100)
})

test('a bow requires ownership and aiming at a person escalates faster than open water',()=>{
 for(const aimed of [false,true]){
  const {w,p,d}=crew()
  pose(w,p,'bow',{aim:true})
  tick(w)
  assert.equal(p.aim,false)
  assert.ok(!p.justice)
  p.gear.bow=true
  pose(w,p,'bow',{aim:true,yaw:aimed?face(p.travel,d.emissary):d.yaw+Math.PI})
  tick(w,26)
  assert.equal(p.justice.level,aimed?1:0)
  if(!aimed)tick(w,24)
  assert.equal(p.justice.charge,'threat')
  assert.equal(p.hp,100)
 }
})

test('only accepted combat starts a disturbance, no client-supplied crime or target',()=>{
 const {w,p,v}=crew()
 for(const a of [{type:'justice',op:'assault',level:3},{type:'combat',move:'attack'},
  {type:'combat',move:'bash'},{type:'combat',move:'unknown'}])w.action(p,a)
 tick(w)
 assert.ok(!p.justice)
 pose(w,p,'sword',{yaw:p.travel.yaw+Math.PI})
 for(let i=0;i<30;i++)shore(w,p,'attack',{victim:v.justice.guards[0].id})
 tick(w,4)
 assert.equal(p.justice.level,0)
 assert.ok(v.justice.guards.every(g=>g.hp===g.maxHp))
 shore(w,p,'attack') // Still recovering from the miss.
 assert.equal(p.justice.level,0)
 tick(w,3);shore(w,p,'attack')
 assert.equal(p.justice.charge,'threat')
 assert.equal(v.enemies.length,0)
})

for(const tool of ['sword','bow','pistol'])test(tool+' contacts a resident nonlethally, never pays rewards or leaks proxy actors',()=>{
 const group=crew(),{w,p,v,d,events}=group
 const {gold}=p,post=()=>JSON.stringify(d.npc.map(n=>[n.role,n.day||n].map(v=>v.x===undefined?v:[v.x,v.y,v.z]))),npc=post()
 assault(group,tool)
 assert.equal(v.justice.alerts[0].state,'panic')
 assert.equal(post(),npc)
 assert.equal(v.enemies.length,0)
 assert.equal(p.gold,gold)
 assert.equal((p.growth.xp.blade||0),0)
 assert.ok(!events.some(m=>m.fatal||m.kind==='hurt'))
 assert.ok(!JSON.stringify(w.save()).includes('"contact":true'))
})

test('a cancelled cut, a missed shot and a facing-away cut do not count as contact',()=>{
 for(const k of ['cancel','miss','back']){
  const {w,p,d}=crew()
  p.gear.bow=true
  Object.assign(p.travel,d.world(1.6,d.tip-5))
  pose(w,p,k==='miss'?'bow':'sword',{yaw:face(p.travel,d.emissary)+(k==='back'?Math.PI:0),pitch:k==='miss'?1:0})
  shore(w,p,'attack')
  if(k==='cancel')w.action(p,{type:'combat',move:'dodge',right:1,fwd:0})
  tick(w,9)
  assert.equal(p.justice.level,0)
 }
})

test('only the issuing region remembers the warrant after a save and a voyage',()=>{
 const group=crew(),{w,p,v}=group
 const friend=w.add('other','Friend')
 shore(w,friend,'land')
 assault(group)
 law(w,friend,'pay',{id:p.id})
 tick(w,33)
 assert.ok(v.justice.guards.every(g=>g.target!==friend.id))
 assert.equal(friend.hp,100)
 assert.ok(!friend.justice)
 assert.equal(p.justice.level,2)
 p.shipless=false;shore(w,p,'yard')
 tick(w)
 assert.ok(!p.travel)
 law(w,p,'surrender')
 assert.equal(p.justice.level,2)
 const [next,q]=restored(w)
 q.ship.port='elm'
 shore(next,q,'land')
 tick(next)
 assert.equal(q.justice.level,0)
 assert.equal(q.justice.towns.west.level,2)
 assert.ok(!q.justice.pursuit)
 assert.ok(!next.w.province.justice.guards.some(g=>g.port==='elm'&&g.target===q.id))
 q.travel={...group.d.spawn,pitch:0,steps:0}
 tick(next,2)
 assert.equal(q.justice.port,'west')
 assert.ok(q.justice.pursuit)
})

test('payment puts the sword away, rejects insolvent and forged attempts and debits the purse exactly once',()=>{
 const group=crew(),{w,p}=group
 assault(group)
 const fine=p.justice.fine,initial=p.gold=40
 p.gold=fine-1
 law(w,p,'pay',{amount:-10})
 assert.equal(p.gold,fine-1)
 assert.ok(p.justice.level)
 p.gold=initial
 law(w,p,'pay',{fine:-999})
 law(w,p,'pay')
 assert.equal(p.gold,initial-fine)
 assert.equal(p.tool,'hands')
 assert.equal(p.justice.level,0)
 assert.equal(p.justice.record,1)
 assert.equal(p.gold,initial-fine)
})

test('custody cancels queued attacks, prevents travel, fishing, crafting and movement, and survives reconnect',()=>{
 const group=crew(),{w,p}=group
 assault(group)
 tick(w,3);shore(w,p,'attack')
 assert.ok(w.marches.combat.cuts.length)
 p.gold=0
 const fine=p.justice.fine
 law(w,p,'surrender',{duration:0})
 assert.equal(p.justice.assessed,fine)
 assert.equal(p.justice.town,group.d.port.name)
 assert.equal(p.justice.how,'surrender')
 assert.equal(p.justice.fine,0)
 assert.equal(w.marches.combat.cuts.length,0)
 assert.equal(p.justice.until,w.w.time+sentence(2))
 const [next,q]=restored(w)
 const where={...q.travel}
 for(const a of [{type:'workshop'},{type:'joinery'},{type:'angling',op:'wind',lure:0},
  {type:'combat',move:'attack'},{type:'pack'},{type:'market',op:'pack'},{type:'use'}]){
  assert.ok(justiceBlocked(next,q,a))
  next.action(q,a)
 }
 for(const op of ['yard','home','climb','attack','land'])shore(next,q,op)
 pose(next,q,'sword',{x:where.x+.1})
 tick(next,sentence(2)*10-1)
 assert.deepEqual({...q.travel},where)
 assert.ok(!q.fishing&&q.tool==='hands')
 assert.equal(q.gold,0)
 assert.ok(q.justice.until>next.w.time)
 tick(next,2)
 assert.equal(q.justice.duration,0)
 // Let out of the plank, on dry stone, with room to swing one's arms.
 assert.ok(!q.justice.boards&&Math.hypot(q.travel.x-where.x,q.travel.z-where.z)>.5)
 pose(next,q,'sword');tick(next)
 assert.ok(q.justice.warning)
})

test('guard windups can be parried, dodged or interrupted by sheathing',()=>{
 for(const defense of ['parry','evade','stow']){
  const group=crew(),{w,p,v,events}=group
  assault(group)
  const attack=()=>v.justice.guards.find(g=>g.wind>w.w.time&&g.wind-w.w.time<.21)
  until(w,attack)
  if(defense==='evade')w.action(p,{type:'combat',move:'dodge',right:0,fwd:1})
  else pose(w,p,defense==='stow'?'hands':'sword',{guard:true,yaw:face(p.travel,attack())})
  tick(w,3)
  assert.equal(p.hp,100)
  if(defense==='stow')assert.ok(!v.justice.guards.some(g=>g.wind))
  else assert.ok(events.some(m=>m.kind===defense))
 }
})

test('guards can be staggered and subdued without loot, XP or permanent removal',()=>{
 const {w,p,v}=crew()
 tick(w)
 const g=v.justice.guards[0]
 Object.assign(p.travel,{x:g.x,y:g.y,z:g.z})
 p.travel.z+=1.3
 p.gear.steel=true
 p.workshop={edge:w.w.time+20}
 const gold=p.gold
 // A watchman takes a fight to put down.
 for(let n=0;n<8&&!v.justice.guards[0].down;n++){
  Object.assign(p.travel,{x:v.justice.guards[0].x,z:v.justice.guards[0].z+1.3})
  pose(w,p,'sword',{yaw:face(p.travel,v.justice.guards[0])})
  shore(w,p,'attack')
  tick(w,8)
 }
 assert.equal(p.justice.charge,'resist')
 assert.equal(p.justice.level,3)
 assert.ok(v.justice.guards[0].down)
 assert.equal(p.gold,gold)
 assert.equal((p.growth.xp.blade||0),0)
 law(w,p,'surrender')
 tick(w,190)
 assert.equal(v.justice.guards[0].hp,g.maxHp)
})

test('guards arrest instead of killing, put the offender in the stocks, and stop striking after capture',()=>{
 const group=crew(),{w,p,d}=group
 assault(group)
 // Already badly hurt: this is about the arrest, not how long it takes.
 p.hp=20
 until(w,()=>p.justice.how==='caught',230)
 const hp=p.hp
 assert.ok(hp>0&&hp<10)
 assert.ok(p.justice.boards&&distance(p.travel,d.boards)<.6)
 tick(w,20);assert.equal(p.hp,hp)
 tick(w,sentence(3)*10+20)
 assert.ok(p.hp>=60)
 assert.ok(!p.justice.level&&!p.justice.duration)
})

test('all outlaw camps remain outside watch jurisdiction even inside a map district',()=>{
 const {w,p}=crew()
 for(const c of marches){
  p.travel={x:c.x,z:c.z,y:w.atlas.height(c.x,c.z),yaw:0,pitch:0}
  p.district=c.port.id;p.tool='sword'
  shore(w,p,'attack')
  tick(w,4)
  assert.ok(!p.justice)
 }
})

test('crowd reaction selects urgency then proximity, ignores other towns and expires',()=>{
 const a={port:'west',end:10,x:1,z:2,state:'wary'}
 const b={...a,state:'panic',x:10},c={...b,x:6},d={...c,x:4,port:'oak'}
 const v={justice:{alerts:[a,b,c,d]}}
 assert.equal(reaction(v,'west',1,2,5),c)
 assert.equal(reaction(v,'west',1,2,10),null)
 assert.equal(reaction(v,'west',100,2,5),null)
 assert.equal(reaction(v,'oak',1,2,5),d)
})

test('agents of the watch follow through real inn doors without passing through walls',()=>{
 const {w,p}=crew()
 for(const port of w.atlas.ports){
  const d=district(w.atlas,port),inn=d.lots.find(o=>o.room)
  // Stand in the aisle just beyond the hearth, well inside the doorway.
  p.travel={...d.world(inn.x,inn.z+1),y:inn.y,yaw:0,pitch:0,steps:0}
  assert.ok(!d.blocked(p.travel.x,p.travel.z),port.id+' inn aisle')
  // Somebody has just reported it: the watch knows the house.
  p.justice={port:port.id,level:2,fine:8,charge:'assault',offenseAt:w.w.time}
  p.tool='sword';p.hp=100
  for(let i=0;i<95&&p.hp===100;i++){
   tick(w)
   for(const g of w.w.province.justice.guards){
    assert.ok(!d.blocked(g.x,g.z)&&g.y>0,port.id)
   }
  }
  assert.ok(p.hp<100,port.id)
 }
})

test('a low market counter does not shield the vendor but solid inn walls stop a blade',()=>{
 for(const wall of [false,true]){
  const {w,p,d}=crew()
  const shop=d.lots.find(l=>wall?l.room:l.type==='stall'&&l.local)
  const t=wall?d.world(shop.x+shop.room.bar.x,shop.z-1.243):
   d.world(shop.x-.51*Math.sin(shop.a),shop.z-.51*Math.cos(shop.a))
  const q=wall?d.world(shop.x+shop.room.bar.x,shop.z-3.8):
   d.world(shop.x+2*Math.sin(shop.a),shop.z+2*Math.cos(shop.a))
  Object.assign(p.travel,q,{y:shop.y,yaw:face(q,t)})
  assert.ok(distance(p.travel,t)<3.8)
  p.tool='sword'
  shore(w,p,'attack');tick(w,3)
  assert.equal(p.justice?.level||0,wall?0:2)
 }
})

test('swimming under a pier does not brandish equipment, fire a weapon or discharge a warrant',()=>{
 const group=crew(),{w,p}=group
 const land={...p.travel}
 Object.assign(p.travel,{y:-1.59,depth:1,swim:true})
 p.tool='bow';p.gear.bow=true
 shore(w,p,'attack')
 w.action(p,{type:'combat',move:'attack'})
 assert.equal(w.marches.combat.shots.length,0)
 tick(w,9)
 assert.ok(!p.justice)
 Object.assign(p.travel,land,{swim:false,depth:0})
 assault(group)
 Object.assign(p.travel,{y:-1.59,depth:1,swim:true})
 tick(w)
 law(w,p,'surrender')
 assert.equal(p.justice.level,2)
 assert.equal(p.justice.pursuit,false)
})

test('a friend standing beside the accused can cover the quoted fine or lift the bar once',()=>{
 const c=crew(),{w,p,d}=c
 assault(c)
 const friend=w.add('two','Rob');shore(w,friend,'land')
 const fine=p.justice.fine,before=p.gold
 const pay=()=>law(w,friend,'cover',{id:p.id,fine})
 friend.travel={...p.travel,x:p.travel.x+5};friend.gold=50;pay();assert.equal(friend.gold,50)
 friend.travel={...p.travel};friend.gold=0;pay();assert.equal(p.justice.fine,fine)
 friend.gold=50;law(w,friend,'cover',{id:p.id,fine:1});assert.equal(friend.gold,50)
 pay();pay();assert.equal(p.justice.level,0);assert.equal(friend.gold,50-fine);assert.equal(p.gold,before)
 p.justice={level:2,fine:14}
 law(w,p,'surrender');assert.ok(p.justice.boards)
 const free=()=>law(w,friend,'free',{id:p.id,until:p.justice.until})
 friend.travel={...d.spawn};free();assert.ok(p.justice.boards)
 friend.travel={...p.travel};friend.justice={until:w.w.time+1}
 free();assert.ok(p.justice.boards)
 friend.justice=null;free();assert.ok(!p.justice.boards)
 assert.equal(p.walkAt,w.w.time);assert.equal(p.justice.duration,0)
 assert.equal(friend.gold,50-fine)
})

test('being let out of the stocks leaves you with enough health to run',()=>{
 const group=crew(),{w,p}=group
 assault(group)
 p.hp=1;p.ills={bleeding:2}
 law(w,p,'surrender')
 assert.ok(p.justice.boards)
 w.w.time=p.justice.until+.2
 tick(w,2)
 assert.ok(!p.justice.boards)
 assert.ok(p.hp>=60,'expected at least 60 HP on release, got '+p.hp)
 assert.ok(!p.ills?.bleeding,'bleeding should not follow out of the stocks')
})

test('arrest is a visible move you can break free of with dodge or distance before the stocks',()=>{
 const group=crew(),{w,p,v}=group
 assault(group)
 // Already badly hurt: this is about the arrest, not how long it takes.
 p.hp=20
 // Drive player down until a guard initiates the arrest move
 until(w,()=>p.justice.grab||p.justice.how==='caught',230)
 assert.ok(p.justice.grab,'expected visible arrest grab before instant capture')
 assert.ok(!p.justice.boards&&p.justice.how!=='caught','must not teleport to stocks before grab finishes')
 const grabber=v.justice.guards.find(g=>g.id===p.justice.grab.by)
 assert.ok(grabber&&grabber.move==='arrest'&&grabber.wind>w.w.time,'guard telegraphs arrest move')
 // Dodge breaks free even at low stamina
 p.stamina=0
 w.action(p,{type:'combat',move:'dodge',right:1,fwd:0})
 assert.ok(!p.justice.grab,'dodge breaks free of arrest grab')
 assert.ok(!p.justice.boards&&p.justice.how!=='caught','still free after breaking grab')
 tick(w)
 const after=v.justice.guards.find(g=>g.id===grabber.id)
 assert.ok(after.stun>w.w.time,'breaking free staggers the arresting guard')

 // Pulling out of reach also breaks a fresh arrest grab
 p.justice.grabCool=0;p.hp=8
 for(const g of w.watch.posts.get('west').guards){g.stun=0;g.next=0}
 until(w,()=>p.justice.grab,80)
 assert.ok(p.justice.grab)
 p.travel.x+=5
 tick(w,2)
 assert.ok(!p.justice.grab&&!p.justice.boards,'moving away breaks free before capture')
})

test('justice phases clearly distinguish chased, searching, unpaid fine and active arrest',async()=>{
 const {justicePhase}=await import('../shared/justice.js')
 assert.ok(justicePhase,'expected justicePhase export')
 const chased=justicePhase({level:2,pursuit:true,searching:false,charge:'assault',fine:8},10)
 const searching=justicePhase({level:2,pursuit:true,searching:true,charge:'assault',fine:8},10)
 const fine=justicePhase({level:2,pursuit:false,searching:false,charge:'assault',fine:8},10)
 const arrest=justicePhase({level:2,pursuit:true,grab:{until:12},charge:'assault',fine:8},10)
 assert.equal(chased.phase,'chased')
 assert.equal(searching.phase,'searching')
 assert.equal(fine.phase,'fine')
 assert.equal(arrest.phase,'arrest')
 assert.equal(new Set([chased.tone,searching.tone,fine.tone,arrest.tone]).size,4,'every state has its own visual tone')
 assert.match(chased.label,/Chased/i)
 assert.match(searching.label,/Searching/i)
 assert.match(fine.label,/Unpaid fine/i)
 assert.match(fine.short,/Fine/i)
 assert.notEqual(chased.label,searching.label)
 assert.notEqual(searching.label,fine.label)
})

test('an old warrant can be paid on the approach before the watch gives chase',()=>{
 const {w,p,d}=crew()
 p.gold=40
 wanted(w,p,2,'piracy')
 w.w.time+=30
 const go=x=>{
  const q=d.world(x,0)
  Object.assign(p.travel,q,{y:w.atlas.height(q.x,q.z)})
  tick(w,2)
 }
 go(Math.max(d.q,d.r)+28)
 assert.equal(jurisdiction(w,p.travel),null)
 assert.equal(p.justice.edge,d.port.name)
 assert.ok(!p.justice.pursuit&&!p.justice.grab)
 go(Math.max(d.q,d.r)+68)
 assert.equal(p.justice.edge,null)
 law(w,p,'pay')
 assert.equal(p.gold,40)
 go(Math.max(d.q,d.r)+28)
 const fine=p.justice.fine
 law(w,p,'pay')
 assert.equal(p.gold,40-fine)
 assert.equal(p.justice.level,0)
})

test('the watch sent to the street and the watch in the gun sights move on the same tick',()=>{
 const {w,v}=crew()
 let moved=false,last=new Map()
 for(let i=0;i<18;i++){
  tick(w)
  const frame=w.marches.combat.frames.at(-1)
  assert.equal(frame.time,w.w.time)
  for(const {id,x,y,z} of v.justice.guards){
   assert.deepEqual(frame.points.get(id),{x,y,z})
   if(last.has(id)&&distance(last.get(id),{x,z})>.01)moved=true
   last.set(id,{x,z})
  }
 }
 assert.ok(moved)
})
test('a search party sets out once, however long and often its quarry reads in a menu',()=>{
 const w=new World(),p=w.add('wanted','W'),x=-18321,z=2187,calls=[];w.w.time=700
 p.shipless=false;p.ship.active=false;p.ship.port=null;p.district=''
 p.travel={x,z,y:w.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 w.msg=m=>{if(/found the trail/.test(m))calls.push(w.w.time)}
 p.jobs.done['elm.chain']=1
 const port=w.atlas.nearest(x,z).id
 const justice=()=>Object.assign(p.justice??={},{level:4,fine:60,port,charge:'killing',towns:{[port]:{fine:60,last:w.w.time,charge:'killing',level:4,until:w.w.time+7200,cool:400}}})
 justice();p.justice.patrol={due:w.w.time,x,z}
 const run=s=>{for(let i=0;i<s*10;i++){p.hp=100;w.tick()}}
 w.still.add(p.id);w.alone=false;const other=w.add('b','B');other.shipless=false;other.ship.active=false;other.travel={...p.travel,x:x+900,y:w.atlas.height(x+900,z)}
 run(20);assert.equal(calls.length,0,'not while reading')
 w.still.delete(p.id);run(3);assert.equal(calls.length,1,'then they come')
 for(let i=0;i<4;i++){w.still.add(p.id);run(4);w.still.delete(p.id);run(1)}
 assert.ok(calls.length===1,'one call in twenty seconds, not '+calls.length)
})
