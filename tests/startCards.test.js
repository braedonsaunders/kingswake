import assert from 'node:assert/strict'
import test from 'node:test'
import {floatable} from '../shared/flotilla.js'
import {nearestLadder} from '../shared/ladders.js'
import {floats} from '../shared/skiffs.js'
import {dens,timber} from '../shared/greatBeasts.js'
import {district} from '../shared/streets.js'
import {starts,buildStart} from '../server/starts.js'
import {createJobs} from '../src/jobs.js'
import {pad} from '../src/pad.js'
import {bearing,range,specs} from '../shared/navy.js'
import {witness} from '../shared/millwright.js'
import {haul} from '../shared/lastHaul.js'
import {watchFire} from '../server/firstFire.js'
import {calendar,seasonAt} from '../shared/season.js'
import {house,houseAt,moorings} from '../shared/driftingHouse.js'
import {movingToLocal} from '../shared/movingSites.js'
import {iceState} from '../shared/ice.js'

const crew=['Rowan','Iris'].map(name=>({name,key:name.toLowerCase()}))
function open(id,after=false){
 const point=starts.get(id),world=buildStart(point,after?[]:crew)
 if(after)world.w.shanty.phase='after'
 const [p,guest]=crew.map(({key,name})=>world.add(key,name))
 const jobs=createJobs({p,w:world.w,walker:p.travel},{chart:()=>world.atlas})
 return {world,p,guest,point,jobs}
}
for(const id of ['litter','flock','ship-ox','ship-snip','three-stars','six-stars']){
 test(id+' opens on the outing until the player chooses a quest',()=>{
  const {p,guest,world,jobs,point}=open(id)
  watchFire(world,p)
  assert.equal(jobs.guide().title,point.title)
  assert.equal(jobs.outing().text,point.line)
  assert.equal(jobs.pin(),null)
  if(point.group==='Animals')assert.equal(p.tool,'hands')
  if(point.stars)assert.match(guest.jobs.outing.text,/clean name/)
  if(id==='ship-ox'||id==='six-stars')assert.ok(p.ship.powder)
  const track=p.jobs.track
  p.jobs.track=''
  assert.ok(!jobs.outing())
  p.jobs.track=track
  world.w.time+=121
  assert.ok(!jobs.outing())
  assert.ok(jobs.guide().title)
 })
}
for(const [id,at] of [['millwright',witness],['lasthaul',haul]]){
 test(id+' opens within speaking distance for both players',()=>{
  const {p,guest,jobs}=open(id)
  assert.ok(!jobs.outing())
  for(const {travel:q} of [p,guest]){
   assert.ok(range(q,at)<3.1&&q.y>0)
   assert.equal(q.yaw,bearing(q,at))
  }
 })
}

test('the powder lesson begins with an offer from Rusk, before choosing oak',()=>{
 const {jobs,p,guest,point}=open('powder')
 for(const person of [p,guest]){
  assert.equal(person.gold,point.gold)
  assert.equal(person.jobs.track,'powder.keel')
  assert.ok(!person.jobs.open['powder.keel'])
 }
 assert.match(jobs.guide().text,/Talk to Rusk/)
 assert.ok(jobs.guide().spot.range<90)
})
for(const id of ['bank','ventures','metals']){
 test(id+' keeps both players outside the shop fittings',()=>{
  const {world,p,guest,jobs,point}=open(id)
  const d=district(world.atlas,world.atlas.ports.find(o=>o.id===p.district))
  for(const person of [p,guest]){
   assert.equal(person.tool,'hands')
   assert.ok(!d.blocked(person.travel.x,person.travel.z))
  }
  assert.equal(jobs.guide().text,point.line)
 })
}

test('Kitto is where the market keeper spends this watch',()=>{
 const {jobs,p,guest}=open('chapter5')
 const {target}=jobs.guide().spot
 for(const player of [p,guest])assert.ok(range(player.travel,target)<2)
})
test('May opens on the same landing as July before boatbuilding with open water',()=>{
 const spring=open('spring'),summer=open('july')
 const {world,point}=spring
 assert.ok(point.opening)
 assert.deepEqual(calendar(world.w),{month:5,name:'May',day:5,season:'Spring'})
 assert.equal(seasonAt(world.w).ice,0)
 assert.equal(seasonAt(world.w).snow,0)
 assert.ok(!iceState(world.atlas))
 for(const slot of ['p','guest']){
  const p=spring[slot],july=summer[slot]
  assert.ok(p.shipless&&!p.gear.skiff&&!p.gear.sword&&!p.angling.rod)
  assert.equal(p.jobs.track,'shanty.line')
  assert.deepEqual(p.travel,july.travel)
  assert.deepEqual(p.worn,july.worn)
  assert.deepEqual(p.gear,july.gear)
 }
})
test('both readers can inspect the chalk ring over a friend’s shoulder and turn away to trade',()=>{
 const {world,p,guest,jobs}=open('spring',true),{target}=jobs.guide().spot
 for(const [i,reader] of [p,guest].entries()){
  const q=reader.travel
  q.x=target.x;q.z=target.z+1+i*.7;q.yaw=bearing(q,target)
  q.y=world.atlas.height(q.x,q.z)
 }
 for(const reader of [p,guest]){
  const ui=createJobs({p:reader,w:world.w,walker:reader.travel,players:[p,guest]},{chart:()=>world.atlas})
  assert.ok(ui.offer()?.urgent)
  reader.travel.yaw+=Math.PI/2
  assert.ok(!ui.offer()?.urgent)
 }
})
test('January starts with winter clothes and the same gear as July otherwise',()=>{
 const {p}=open('january')
 assert.equal(p.worn.body,'furCoat')
 assert.equal(p.gear.bow,open('july').p.gear.bow)
})
test('the frozen ship does not offer boarding inside the fishing hut',()=>{
 const {p,guest,jobs}=open('ice')
 for(const player of [p,guest]){
  assert.ok(range(player.travel,p.ship)>75)
  assert.ok(player.travel.pitch<-.5)
 }
 assert.match(jobs.guide().text,/fish/)
})

for(const id of ['tidecallers1','tidecallers2']){
 test(id+' can cast the opening spell from either starting position',()=>{
  for(const slot of ['p','guest']){
   const lake=open(id),p=lake[slot],job=p.jobs.track
   lake.world.action(p,{type:'magic'})
   for(let n=0;n<70;n++)lake.world.tick()
   assert.equal(p.jobs.open[job].s,1,slot)
  }
 })
}
test('Redwake · both hands reach the float and the front of the peg rail at their South Bay berths',()=>{
 for(const [card,berth,x,z,r] of [['redwake2',1,-8,-2,1.45],['redwake3',2,1.8,-7.8,1.9]]){
  const {world:{w},p,guest}=open(card),pose=houseAt(w.time,w)
  assert.ok(range(pose,moorings[berth])<9)
  assert.ok(range(p.travel,guest.travel)>1)
  for(const {travel:q} of [p,guest]){
   const {lx,lz}=movingToLocal(q.x,q.z,pose)
   assert.ok(Math.hypot(lx-x,lz-z)<r)
   if(berth===1)assert.ok(q.swim&&lx<-6.25)
   else{
    assert.equal(q.rideSite.id,house)
    assert.ok(lz>-8&&lz<-6)
   }
  }
 }
})

test('neither Redwake player is searched while reading the first instruction',()=>{
 const {world,p,guest}=open('redwake1')
 for(let n=0;n<100;n++)world.tick()
 for(const person of [p,guest]){
  const r=person.jobs.open['red.sole']
  assert.equal(r.s,0)
  assert.ok(!r.held&&!r.warn)
 }
})

test('both brigs can cut across the payroll lane, clear of the escort',()=>{
 const {world,p,guest}=open('ship-gold')
 const convoy=world.w.fleet.enemies.filter(e=>e.hunt==='gold')
 const barge=convoy.find(e=>!e.post)
 assert.equal(convoy.length,3)
 assert.ok(range(p.ship,guest.ship)>50&&range(p.ship,guest.ship)<100)
 for(const {ship:s} of [p,guest]){
  assert.ok(convoy.every(e=>range(s,e)>45))
  assert.ok(range(s,barge)<310)
  assert.ok(Math.cos(bearing(barge,s)-barge.yaw)>0)
  assert.equal(s.yaw,bearing(s,barge))
 }
})
test('the first hatchling and the Borrower are in sight when they wake',()=>{
 for(const id of ['lasthatch','borrower']){
  const {world,p,guest}=open(id)
  for(let n=0;n<4;n++)world.tick()
  const beast=world.marches.hunt.animals['den:'+id+'/0']
  for(const {travel:q} of [p,guest])assert.ok(Math.cos(q.yaw-bearing(q,beast))>.98,id)
 }
})
test('Nora stays in reach while both players read the journal',()=>{
 const {world,p,guest,jobs}=open('chapter6')
 for(let n=0;n<=10;n++){
  for(const person of [p,guest])assert.ok(range(person.travel,jobs.guide().spot.target)<3)
  world.w.time++
 }
})

for(const id of ['ironjaw','sedgemaw']){
 test(id+' launches both skiffs afloat and facing the den',()=>{
  const {world,p,guest}=open(id)
  for(const player of [p,guest]){
   const v=world.w.province,s=v.skiffs[player.travel.row]
   assert.ok(floats(world.atlas,v,s))
   assert.ok(Math.cos(s.yaw-bearing(s,dens[id]))>.98)
  }
 })
}
for(const id of ['irontusk','cinderback']){
 test(id+' gives both players a clear approach past the stockade',()=>{
  const {world,p,guest}=open(id)
  for(const player of [p,guest]){
   const q=player.travel,h=dens[id]
   assert.equal(player.tool,'spear')
   assert.ok(player.belt.includes(player.tool))
   for(let i=0;i<=50;i++)assert.ok(!timber(world.w.province,q.x+(h.x-q.x)*i/50,q.z+(h.z-q.z)*i/50,.28))
  }
 })
}

test('a fast crew beating the Needle gets the same opening as a late watch',()=>{
 for(const id of ['ship-needle','ship-assize']){
  const {world,p,guest}=open(id)
  for(const {ship:s} of [p,guest]){
   assert.equal(s.grace-world.w.time,180)
   assert.equal(s.ambush-(s.total||0),180)
  }
 }
})

test('the signals reach four captains in sight of each brig',()=>{
 const {world,p,guest,jobs,point}=open('fleet')
 assert.equal(jobs.guide().text,point.line)
 const ships=[]
 for(const player of [p,guest]){
  const s=player.ship,escorts=player.ships.filter(o=>o.escort===player.id)
  assert.equal(escorts.length,4)
  for(const o of escorts){
   assert.ok(Math.cos(s.yaw-bearing(s,o))>.9)
   assert.ok(floatable(world.atlas,o,specs(o)))
  }
  world.action(player,{type:'fleet',op:'signal',signal:'Hold'})
  assert.ok(escorts.every(o=>o.signal==='Hold'))
  ships.push(s,...escorts)
 }
 for(const s of ships)assert.ok(ships.every(o=>o===s||range(s,o)>=45))
})

for(const id of ['apart','together']){
 test(id+' leaves both crews clear of passing ships as they join the fight',()=>{
  const {world,p,guest}=open(id)
  const f=world.w.fleet
  for(const player of [p,guest]){
   const side=f.battle.hands[player.id].side
   const lead=f.enemies.find(e=>e.battle?.side===side&&!e.post)
   assert.ok(player.jobs.outing.text.includes(lead.name))
   assert.equal(player.ship.yaw,bearing(player.ship,lead))
  }
  for(let n=0;n<100;n++){
   for(const {ship} of [p,guest])assert.ok(f.enemies.every(e=>!e.battle||range(ship,e)>45))
   world.tick()
  }
 })
}

test('either builder can ride the lift without stepping into the shaft',()=>{
 const {world,p,guest,jobs,point}=open('builder')
 assert.equal(jobs.guide().text,point.line)
 for(const player of [p,guest]){
  const l=nearestLadder(world.w.province,world.atlas,player.travel)
  assert.ok(l?.down&&l.hoist)
  assert.equal(player.tool,'hands')
 }
})

test('the town receives the promised warning in the first ten seconds',()=>{
 const {world,jobs,point}=open('raid')
 assert.equal(jobs.guide().text,point.line)
 for(let n=0;n<100;n++)world.tick()
 assert.equal(world.w.province.holds[0].warning?.id,'grubb')
})

test('both airships can lift at once',()=>{
 const {world,p,guest,jobs,point}=open('airship')
 assert.equal(jobs.guide().text,point.line)
 for(const player of [p,guest]){
  world.action(player,{type:'navy',op:'ballast'})
  assert.ok(player.ship.ballast)
 }
 assert.match(jobs.guide().text,/^Rising · \d+ s/)
 world.w.time+=125
 delete p.ship.ballast
 p.ship.lift=190
 assert.match(jobs.guide().text,/Press W to fly.*Press U to land/)
 p.ship.anchor=false
 assert.match(jobs.guide().text,/Space to anchor.*U to land/)
 p.ship.anchor=true
 p.ship.wheel=-1
 assert.match(jobs.guide().text,/Explore the cabin/)
 p.ship.wheel=0
 assert.equal(jobs.pin(),null)
 world.action(p,{type:'navy',op:'ballast'})
 assert.match(jobs.guide().text,/^Landing/)
 p.jobs.track=null
 assert.equal(jobs.outing(),undefined)
})
test('the packet teaches the gangway, turn and full stop before suggesting lift',()=>{
 const {p,world,jobs}=open('airship'),s=p.ship
 s.pilotage={kind:'in'}
 assert.match(jobs.outing().text,/gangway/)
 s.pilotage.kind='off'
 assert.match(jobs.outing().text,/harbour turn/)
 delete s.pilotage
 s.anchor=true;s.speed=1
 assert.match(jobs.outing().text,/stop/)
 s.active=false
 const g={p,w:world.w,walker:{aboard:true}}
 assert.match(createJobs(g,{}).outing().text,/wheel to cast off/)
 g.walker.aboard=false
 assert.equal(createJobs(g,{}).outing(),undefined)
 s.active=true;s.speed=0
 world.w.time=1101
 assert.match(jobs.outing().text,/Storm.*sail/)
 g.walker.row='jolly.'+s.uid
 assert.match(createJobs(g,{}).outing().text,/climb aboard/)
})

test('Martha hails both schooners and lays her guns on the crossing after the toll offer',()=>{
 const {world,p,guest}=open('ship-toll'),hailed=new Set()
 const e=world.w.fleet.enemies.find(o=>o.hunt==='toll')
 const msg=world.msg.bind(world)
 world.msg=(line,kind,id)=>{if(line.startsWith('Martha Gate demands'))hailed.add(id);msg(line,kind,id)}
 for(const o of [p,guest])world.action(o,{type:'navy',op:'canvas',sail:3,rev:o.ship.rev})
 for(let i=0;i<150&&!e.aimAt;i++)world.tick()
 assert.deepEqual(hailed,new Set([p.ship.id,guest.ship.id]))
 assert.ok(world.w.time>=e.warned&&e.aimAt>world.w.time+1.2)
 assert.ok(hailed.has(e.chasing))
})

test('the first turn is visible on the pier, and the bonfire explains placement',()=>{
 for(const [id,who] of [['powder','Rusk'],['proof','Tern']]){
  const {jobs}=open(id)
  assert.match(jobs.guide().text,new RegExp('Turn left.*Talk to '+who))
 }
 const {jobs,p}=open('bonfire')
 assert.match(jobs.guide().text,/Press B, then click/)
 p.goods.wood=0
 assert.match(jobs.guide().text,/timber/)
})

test('only the drover with the dog is asked to call it',()=>{
 const {p,guest}=open('flock')
 assert.ok(p.companion?.wait)
 assert.match(p.jobs.outing.text,/calls the dog/)
 assert.ok(!guest.companion)
 assert.doesNotMatch(guest.jobs.outing.text,/dog/)
 assert.match(guest.jobs.outing.text,/sheep/)
})

test('the live Still Pool objective follows a change of controls at the first hand',()=>{
 const {jobs,p}=open('ironisland'),was=pad.on
 assert.equal(p.spell,'light')
 try{
  pad.on=false
  assert.match(jobs.guide().text,/Press \/ to cast Weak Light/)
  pad.on=true
  assert.match(jobs.guide().text,/Hold RB to cast Weak Light/)
 }finally{pad.on=was}
})

test('the fight keeps the nearby clear objective or the beast, never a distant errand',()=>{
 const ward=open('cutwardens1'),beast=open('frostking'),inn=open('sign-on')
 assert.equal(ward.jobs.guide(null,null,true)?.title,'Two Left Sleeves')
 assert.equal(beast.jobs.guide(null,null,true)?.title,beast.point.title)
 assert.equal(inn.jobs.guide(null,null,true),null)
})
