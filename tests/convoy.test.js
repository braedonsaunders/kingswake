import {tierOf,focusPower,powerAt,BEST} from '../shared/ladder.js'
import {tipOf,weaponHand} from '../src/armsHands.js'
import {Box3} from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {narrowFleet} from './narrowFleet.js'
import {tickNavy} from '../server/navy.js'
import {beaten,watchWork} from '../server/convoy.js'
import {build,fleetAction,takeShip,underway,prizeHull} from '../server/flotilla.js'
import {roles,learn,talent,story,recruit} from '../shared/officers.js'
import {shipDeckPeople} from '../shared/deckPeople.js'
import {range,specs,vessel,draught} from '../shared/navy.js'
import {reply} from '../shared/peopleTalk.js'

const saved=w=>JSON.parse(JSON.stringify(w.save()))
const five=()=>{
 const world=new World(),p=world.add('one','One'),w=world.w
 narrowFleet({world,p,w})
 return {world,p,w,ships:[p.ship,...p.ships]}
}
function run(world,n,check){
 for(let i=0;i<n;i++){world.w.time+=.1;tickNavy(world);check?.()}
}
for(const plans of [true,false])test('1200 ticks after loading '+(plans?'old designs':'separate hulls')+' without officers',()=>{
 const lake=new World(),old=lake.add('one','One')
 old.gold=179;old.ship.goods.fish=31;old.ship.hp=84;old.ship.mag.chain=1
 old.gear.sword=1;old.gear.mail=1
 old.ship.owned.push('brig')
 if(plans){
  delete old.ships;delete old.nextHull;delete old.ship.uid
  old.ship.plans={brig:{hull:'brig',name:'Pike'}}
 }else{
  const brig=build(old,{hull:'brig',name:'Pike'},lake.atlas.ports[1])
  brig.goods.wood=15;brig.hp=95;delete brig.officers
  old.ships.push(brig);old.jobs.done['elm.chain']=1
 }
 delete old.ship.officers
 const world=new World(saved(lake)),p=world.add('one','One')
 assert.match(p.fleetNotice,/ships and stores/)
 for(let i=0;i<1200;i++)world.tick()
 assert.equal(p.gold,179);assert.equal(p.ship.hp,84);assert.equal(p.ship.mag.chain,1)
 assert.equal(p.gear.sword,1);assert.equal(p.gear.mail,1)
 assert.equal(p.ship.goods.fish,31)
 const q=new World(saved(world)).add('one','One')
 assert.ok(!q.fleetNotice)
 assert.equal(q.ships.length,plans?1:2)
 assert.equal(q.ships[0].name,'Pike')
 for(const s of [q.ship,...q.ships])assert.deepEqual(Object.keys(s.officers),roles)
 if(!plans){
  assert.equal(q.ships[0].hp,95);assert.equal(q.ships[0].goods.wood,15)
  assert.equal(q.ships[1].officers.captain.name,'Fen Rook')
  assert.equal(q.ships[1].escort,p.id)
 }
})
test('Five keels follow the pilot through Hay Narrows without fouling or grounding',()=>{
 const {world,ships}=five()
 const hulls=ships.map(specs)
 run(world,1200,()=>{
  for(const [i,s] of ships.entries()){
   assert.equal(s.hp,hulls[i].hp)
   assert.ok(world.atlas.height(s.x,s.z)<=-draught(hulls[i]))
   for(let j=0;j<i;j++)assert.ok(range(s,ships[j])>(hulls[j].L+hulls[i].L)*.5)
  }
 })
 for(const s of ships){assert.ok(s.x> -12910);assert.ok(s.officers.captain.xp>5)}
})
test('Flags reach one ship or all four and respect a second captain’s command',()=>{
 const {world,p,w}=five(),friend=world.add('two','Two')
 narrowFleet({world,p:friend,w})
 const signal=(signal,uid)=>{w.time++;fleetAction(world,p,{op:'signal',uid,signal})}
 signal('Hold',p.ships[1].uid)
 assert.deepEqual(p.ships.map(s=>s.signal),['Follow','Hold','Follow','Follow'])
 signal('Attack',friend.ships[1].uid)
 assert.equal(friend.ships[1].signal,'Follow')
 signal('Defend')
 assert.ok(p.ships.every(s=>s.signal==='Defend'&&s.flagAt>w.time))
 const spare=build(p,{name:'Fifth',hull:'brig'},world.atlas.ports[0])
 spare.officers.captain=recruit(spare,'captain',0);p.ships.push(spare)
 fleetAction(world,p,{op:'join',uid:spare.uid})
 assert.ok(!spare.escort)
})
test('The old captain takes over when you row to your second ship',()=>{
 const {world,p}=five(),other=p.ships[0],old=p.ship.uid
 p.ship.anchor=true
 p.travel={swim:true,x:other.x,z:other.z,y:-.5}
 run(world,1)
 assert.ok(p.ships.every(s=>s.anchor&&!s.speed))
 world.action(p,{type:'fleet',op:'take',uid:other.uid})
 assert.ok(p.travel.aboard);assert.equal(p.ship.uid,other.uid)
 const back=p.ships.find(s=>s.uid===old)
 assert.equal(back.officers.captain.name,'Orra Brass')
 assert.equal(back.escort,p.id)
 assert.ok(!p.ship.escort)
})
test('A beaten ship comes home with her crew, fittings and goods and must be mended',()=>{
 const {world,p,w}=five(),s=p.ships[0],id=s.uid
 s.goods.wood=9;s.hp=0
 beaten(world,s)
 assert.ok(!s.escort&&s.limp&&!takeShip(world,p,s))
 w.time+=200;underway(world)
 assert.equal(s.port,'elm');assert.equal(s.uid,id);assert.equal(s.goods.wood,9)
 p.travel=world.atlas.ports[0]
 fleetAction(world,p,{op:'mend',uid:id})
 assert.equal(s.hp,specs(s).hp);assert.ok(!s.limp)
 assert.equal(s.officers.captain.name,'Yew')
})
test('Fen keeps the small boat’s watch and tells the same story as the book',()=>{
 const {p,w}=five(),s=p.ships[2],fen=s.officers.captain
 const at=shipDeckPeople(w,s).find(q=>q.name===fen.name)
 assert.equal(at.people,fen.people)
 assert.equal(reply(at.talk,{times:1}).text,story(fen)[1])
})
test('Work pays experience and a choice cannot be made twice',()=>{
 const {world,p,w}=five(),s=p.ship
 for(const k of roles)s.officers[k]=recruit(s,k,0)
 Object.assign(p,{awakened:true,will:1,hp:65});w.time=700
 s.hp-=5;s.rig=80
 watchWork(world,s,specs(s),.1)
 assert.ok(p.will>1&&p.hp>65&&s.rig>80)
 assert.ok(s.officers.mage.xp&&s.officers.bosun.xp)
 assert.equal(s.officers.gunner.xp,0)
 for(const role of roles){
  const pick=(level,i)=>fleetAction(world,p,{op:'skill',uid:s.uid,role,level,i})
  pick(5,1);assert.equal(talent(s,role,5),undefined)
  learn(s,role,999);assert.equal(s.officers[role].level,10)
  pick(5,0);pick(5,1);pick(10,1)
  assert.equal(talent(s,role,5),0);assert.equal(talent(s,role,10),1)
 }
})
test('A prize remembers her last captain and the ship she came from',()=>{
 const world=new World(),p=world.add('one','One')
 const e=vessel(-12,world.atlas.ports[0],'brig')
 e.skipper='Fenn Wick';e.name='Long Salt'
 assert.ok(prizeHull(world,p,e))
 const o=p.ships[0].officers.captain
 assert.equal(o.name,e.skipper);assert.ok(story(o)[0].includes(e.name))
})
test('The fleet can take a disabled ship and bring back a prisoner through the prize rules',()=>{
 const {world,p,w}=five()
 const s=p.ships[0]
 p.ships=[s]
 Object.assign(p.ship,{x:-17000,z:1500,anchor:true,pilot:false,speed:0})
 Object.assign(s,{x:-17035,z:1500,signal:'Board',speed:0})
 s.officers.boarding=recruit(s,'boarding',1)
 const e=vessel(-404,world.atlas.ports[0],'trader')
 Object.assign(e,{name:'The Rook',x:s.x,z:s.z-35,crew:1,hp:10,active:true})
 w.fleet.enemies=[e]
 run(world,1)
 assert.equal(s.board?.enemy,e.id)
 run(world,240)
 assert.equal(s.board,null);assert.ok(e.dead)
 assert.equal(p.ship.prizes,1);assert.equal(p.ships.at(-1).takenFrom,e.name)
 assert.equal(p.ship.officers.gunner.origin,'Freed')
 assert.ok(s.officers.boarding.xp>0)
})
test('While the owner sleeps the same pilot carries the whole line on fast passage',()=>{
 const {p,world,ships}=five()
 for(const [i,s] of ships.entries())Object.assign(s,{x:-17500-i*36,z:-3500,yaw:Math.PI/2})
 Object.assign(p.ship,{pilot:false,passage:true,route:[]})
 p.resting='ship:'+p.ship.id
 run(world,30)
 assert.ok(p.ship.x> -16700)
 for(const [i,s] of ships.entries())if(i){
  const d=range(s,ships[i-1])
  assert.ok(d>22&&d<48)
  assert.equal(s.hp,specs(s).hp)
 }
})
test('A healer channels Will through the same tier of focus the sailor keeps after changing ships',()=>{
 const {p,world,w}=five()
 p.ship.anchor=true
 p.gear.wand=1;p.gear.staff=BEST
 const other=p.ships[1]
 other.officers.mage=recruit(other,'mage',0)
 assert.ok(takeShip(world,p,other))
 Object.assign(p,{travel:null,awakened:true})
 w.time=700
 const channel=key=>{
  p.tool=key;p.will=0
  watchWork(world,p.ship,specs(p.ship),.1)
  const tier=tierOf(p,key),focus=focusPower(p)
  assert.equal(focus.tier,tier)
  assert.ok(focus.power>=powerAt(tier))
  const model=new Box3().setFromObject(weaponHand(key,tier))
  assert.ok(model.containsPoint(tipOf(key,tier)))
  return p.will
 }
 assert.ok(channel('staff')>channel('wand'))
 assert.equal(tierOf(p,'staff'),BEST)
})
test('The harbour hires a whole watch once, with a different story for every candidate',()=>{
 const world=new World(),p=world.add('one','One'),s=p.ship
 p.gold=200
 const lines=new Set(),names=new Set()
 for(const role of roles){
  const people=new Set()
  for(let i=0;i<7;i++){
   const o=recruit(s,role,i)
   names.add(o.name);people.add(o.people)
   assert.equal(story(o).length,3)
   lines.add(story(o).join(' '))
  }
  assert.equal(people.size,7)
  for(let i=0;i<2;i++)world.action(p,{type:'fleet',op:'hire',uid:s.uid,role,i})
  assert.equal(s.officers[role]?.name,recruit(s,role,0).name)
 }
 assert.equal(names.size,42);assert.equal(lines.size,42)
 assert.equal(p.gold,122)
})
test('Friendly fire stops at a disabled prize and an unanswered signal cannot cross a harbour',()=>{
 const {world,p,w}=five(),s=p.ships[0]
 p.ships=[s]
 Object.assign(p.ship,{x:-17500,z:-3500,speed:0,anchor:true,pilot:false})
 Object.assign(s,{x:-17540,z:-3500,speed:0,signal:'Attack'})
 s.officers.gunner=recruit(s,'gunner',2)
 const e=vessel(-405,world.atlas.ports[0],'brig')
 Object.assign(e,{x:s.x,z:s.z-90,active:true,anchor:false,name:'Black Crow',testing:true})
 w.fleet.enemies=[e]
 let aimed=false,shot=false
 run(world,120,()=>{
  if(s.aimAt>w.time)aimed=true
  if(w.fleet.shots.some(b=>b.escort===p.id)){
   assert.ok(aimed)
   if(!shot){e.hp=1;shot=true}
  }
 })
 assert.ok(shot&&s.officers.gunner.xp>0)
 assert.equal(e.hp,1)
 const port=world.atlas.ports.find(o=>o.id==='elm')
 Object.assign(e,{x:port.x,z:port.z,hp:e.rating,rig:100})
 Object.assign(p.ship,{x:port.x-40,z:port.z})
 Object.assign(s,{x:port.x-80,z:port.z})
 run(world,3)
 assert.ok(!s.aimAt)
})
