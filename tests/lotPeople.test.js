import test from 'node:test'
import assert from 'node:assert/strict'
import {gameScope} from '../server/gameScope.js'
import {roadLines} from '../shared/roads.js'
import {sheetKey,sheetSide} from '../shared/lidar.js'
import {addLotSheet,dropLotSheet,setLotExclusions,lotAt} from '../shared/lots.js'
import {lotLocal,lotInside,lotWorld} from '../shared/lotPlan.js'
import {lotBlocked} from '../shared/lotRules.js'
import {lotShop} from '../shared/lotShops.js'
import {castsNear,worldPose} from '../shared/population.js'
import {approachWard,wardCast} from '../shared/lotPeople.js'
import {warmSpeech} from '../shared/strangers.js'
import {introduction,reply} from '../shared/peopleTalk.js'
import {makePeople} from '../src/peopleRegistry.js'
import {readFileSync} from 'node:fs'
import {lineKey,partKey} from '../src/soundbank.js'

const atlas={height:()=>10}
const world=()=>({time:350,shops:{},province:{casualties:{},justice:{},jobs:{escorts:{}}}})
// A straight stretch of the actual road network. Keep this small survey
// independent of building ids, rebakes and the names of authored wards.
function street(t,tier=3,people='orc'){
 const line=roadLines[0][3]
 let i=2
 while(i<line.length&&Math.hypot(line[i]-line[i-2],line[i+1]-line[i-1])<145)i+=2
 const a=Math.atan2(line[i+1]-line[i-1],line[i]-line[i-2])
 const x=(line[i]+line[i-2])/2,z=(line[i+1]+line[i-1])/2
 const at=(u,v)=>({x:x+u*Math.cos(a)-v*Math.sin(a),z:z+u*Math.sin(a)+v*Math.cos(a)})
 const id=sheetKey(Math.floor(x/sheetSide),Math.floor(z/sheetSide))
 const kinds=tier?['house','shop','row','inn','house','smithy']:['farm']
 const rows=kinds.map((kind,n)=>{
  const u=n*13-26,b=at(u,-11),r=at(u,0)
  return [n,b.x,b.z,-a,9,10,2,kind,people,tier?82200+n*179:82206,tier,r.x,r.z,6-roadLines[0][2]/2]
 })
 const put=()=>addLotSheet(id,new TextEncoder().encode(JSON.stringify(rows)))
 put()
 t.after(()=>dropLotSheet(id))
 return {id,at,put,lots:rows.map(([,x,z])=>lotAt(x,z))}
}
const pose=(p,w,q)=>worldPose(wardCast,p,w,atlas,{},[],null,q)
const roster=(w,q,r=80)=>wardCast.roster(w,atlas,q,r)
test('two views share one working day, reserved seats, keepers, stops and absences',t=>{
 const {at,lots}=street(t),w=world(),q=at(0,0),other=at(17,0)
 assert.ok(castsNear(atlas,q,80,w).includes(wardCast))
 const people=roster(w,q),keys=people.map(p=>p.key)
 assert.equal(new Set(keys).size,keys.length)
 for(const l of lots.filter(l=>lotShop(l))){
  const s=lotShop(l),c=s.counters[0],p=people.find(p=>p.key===c.key)
  assert.equal(p.name,c.keeper.name)
  const o=pose(p,w,q),local=lotLocal(l,o.x,o.z)
  assert.ok(Math.abs(local.x-c.x)<.001&&Math.abs(local.z-c.z+c.reach)<.001)
  w.shops[s.id]={until:810};assert.equal(pose(p,w,q),false);delete w.shops[s.id]
 }
 const main=people.find(p=>p.home===lots[2]&&p.member===0)
 assert.deepEqual(main.day.map(d=>d.job),['work','market','work','tavern','home'])
 for(const d of main.day){
  w.time=d.start+d.period*.5
  const o=pose(main,w,q)
  assert.deepEqual(pose(roster(w,other).find(p=>p.key===main.key),w,other),o)
  if(d.job==='market')assert.ok(lotInside(lots[1],o.x,o.z))
  if(d.job==='tavern')assert.ok(lotInside(lots[3],o.x,o.z))
 }
 const market=main.day[1]
 w.time=market.start+1
 const before=pose(main,w,q)
 w.province.justice.stops={[main.key]:{at:w.time,resume:w.time,until:w.time+5,a:1}}
 w.time+=4
 const holding=pose(main,w,other)
 assert.equal(holding.clip,'chat')
 assert.equal(holding.x,before.x)
 assert.equal(holding.z,before.z)
 w.province.jobs.escorts.x={who:main.key}
 assert.equal(pose(main,w,q),false)
 delete w.province.jobs.escorts.x
 w.province.casualties[main.key]={back:9000}
 assert.equal(pose(main,w,q),false)
 w.time=1880
 assert.equal(people.filter(p=>pose(p,w,q)).length,0)
})
test('walk a day on a rotated street through the doors, never through a wall or a counter',t=>{
 const {at}=street(t),w=world(),q=at(0,0),people=roster(w,q)
 for(let i=0;i<1700;i+=.5){
  w.time=i
  for(const p of people){
   const o=pose(p,w,q)
   if(!o)continue
   assert.ok(Number.isFinite(o.x+o.y+o.z+o.a+o.run))
   assert.equal(lotBlocked(atlas,o.x,o.y,o.z,.15,1.6),false,p.key+' '+i)
   w.time=i+.01
   const next=pose(p,w,q)
   if(next)assert.ok(Math.hypot(o.x-next.x,o.z-next.z)<.04,p.key+' jumped at '+i)
   w.time=i
  }
 }
})
test('a farm family answers through the register, out of sight behind walls, private to its lake',async t=>{
 const {id,at,lots,put}=street(t,0,'dwarf'),q=at(-26,0),w=world(),one=gameScope(),two=gameScope()
 await warmSpeech('dwarf')
 const people=one(()=>roster(w,q))
 assert.equal(people.length,3)
 assert.equal(people.filter(p=>p.kid).length,1)
 const words=[],g={w,shore:atlas,p:{hp:100,id:1},clock:40,sound:{words(text,o){words.push({text,...o});return true}},population:{live:new Map(),hold(){}}}
 const api=g.people=makePeople(g,{send(){}})
 for(const p of people){
  const o=pose(p,w,q)
  g.population.live.clear()
  g.population.live.set(p.key,{...o,person:p,cast:wardCast,hand:{shown:true,greet(){}}})
  g.walker={x:o.x,y:o.y,z:o.z+1,yaw:0}
  const offer=api.offer(g.walker)
  assert.equal(offer.person.id,p.key)
  const intro=introduction(offer.person)
  assert.match(intro.voice,p.kid?/^dwarf-young/:/^dwarf-/)
  offer.go()
  assert.equal(words.at(-1).voice,intro.voice)
  assert.ok(words.at(-1).text)
 }
 const home=lots[0],p=people[0],atWall=lotWorld(home,home.w/2-.7,0)
 g.population.live.clear()
 g.population.live.set(p.key,{...atWall,y:10,person:p,cast:wardCast,hand:{shown:true,greet(){}}})
 g.walker={...lotWorld(home,home.w/2+.7,0),y:10,yaw:home.yaw-Math.PI/2}
 assert.equal(api.offer(g.walker),undefined)
 one(()=>setLotExclusions([{x:home.x,z:home.z,r:5}]))
 assert.equal(one(()=>roster(w,q)).length,0)
 assert.equal(two(()=>roster(w,q)).length,3)
 const before=people.map(p=>[p.name,p.key])
 dropLotSheet(id);put()
 assert.deepEqual(two(()=>roster(w,q)).map(p=>[p.name,p.key]),before)
})

test('a second lake can approach from the other end of the street and load the same actors',t=>{
 const {at}=street(t),w=world(),a=gameScope(),b=gameScope(),player={}
 const q=at(0,0)
 const order=group=>group.map(p=>[p.key,p.name,pose(p,w,q)]).sort(([x],[y])=>x.localeCompare(y))
 const first=a(()=>order(roster(w,q)))
 b(()=>{
  for(let i=0;i<50;i++)approachWard(atlas,player,at(45-i,0))
  assert.deepEqual(order(roster(w,q)),first)
 })
 const group=a(()=>roster(w,q))
 b(()=>setLotExclusions([]))
 assert.equal(a(()=>roster(w,q)),group)
})

test('adults, old folk and children of all seven peoples can answer with an existing take',async t=>{
 const {lines}=JSON.parse(readFileSync(new URL('../public/sound/voice/index.json',import.meta.url)))
 const heard=new Set()
 for(const people of 'human orc dwarf elf gral vesk krell'.split(' ')){
  await warmSpeech(people)
  const {at}=street(t,0,people)
  for(const p of roster(world(),at(-26,0))){
   const who={...p,kind:p.as,place:'ward',doing:'idle'}
   const c=introduction(who)
   if(p.kid)assert.match(c.voice,/young/)
   if(p.age>=58)assert.match(c.voice,/old|Old teller/)
   const {text}=reply(who,{...c,times:0,part:'day',luck:.24,deeds:[]},new Set())
   assert.ok(text)
   const keys=[lineKey(text,c.voice),lineKey(text),partKey(text,c.voice)]
   assert.ok(keys.some(k=>lines[k]?.some(o=>o[2]===c.voice)),c.voice+' '+text)
   heard.add(people)
  }
 }
 assert.equal(heard.size,7)
})

test('two adults keep separate places at their own door across every change of errand',t=>{
 const {at,lots}=street(t),w=world(),q=at(0,0)
 const adults=roster(w,q).filter(p=>p.home===lots[2]&&!p.kid)
 assert.equal(adults.length,2)
 const entries=adults.map(p=>{
  const starts=p.day.map(slot=>{
   w.time=slot.start
   const o=pose(p,w,q)
   assert.ok(o&&!lotBlocked(atlas,o.x,o.y,o.z,.29,1.6))
   return {x:o.x,z:o.z}
  })
  for(const at of starts)assert.ok(Math.hypot(at.x-starts[0].x,at.z-starts[0].z)<.001)
  return starts[0]
 })
 assert.ok(Math.hypot(entries[0].x-entries[1].x,entries[0].z-entries[1].z)>.6)
})
