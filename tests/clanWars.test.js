import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {tickCombat} from '../server/combat.js'
import {tickWrecks} from '../server/marine.js'
import {battleOffer} from '../shared/clanWars.js'
import {supply,plot,boardable,range} from '../shared/navy.js'
import {iceHeight,iceClock} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {pays} from '../shared/market.js'
import {survivors} from '../shared/marine.js'

function sail(g,key,x=19400,z=-6160){
 const p=g.add(key,key)
 p.travel=null;p.atYard=false
 Object.assign(p.ship,{hull:'brig',active:true,x,z,anchor:true,grace:1e8,ambush:1e8})
 supply(p.ship)
 return p
}
function lake(x=19400){
 const g=new World(),{w}=g,p=sail(g,'First',x)
 w.time=3050
 tickNavy(g)
 return {g,w,f:w.fleet,p,b:w.fleet.battle}
}
const act=(g,p,op,id)=>g.action(p,{type:'navy',op,id})
const use=(g,p)=>act(g,p,'war',battleOffer(g.w.fleet,p).id)
function run(g,n){
 for(let k=0;k<n;k++){
  g.w.time=Math.round(g.w.time*10+1)/10
  tickNavy(g)
 }
}
test('the two receipts can be understood from shore, and guns hit only the named hull',()=>{
 const {g,w,p,f}=lake(),lines=[]
 p.travel={x:19400,z:-6170,y:0}
 const hp=p.ship.hp
 g.emit=m=>{if(m.call)lines.push(m.text)}
 run(g,1740)
 assert.ok(boardable(f.enemies.find(e=>e.name==='The Tongs')))
 assert.ok(boardable(f.enemies.find(e=>e.name==='Latch')))
 assert.ok(f.battle.open)
 run(g,800)
 assert.match(lines.join(' '),/Little Hem.*Little Hem.*upside down.*reflection/)
 assert.ok(!f.battle&&f.wrecks.length)
 assert.equal(p.ship.hp,hp)
 const d=Object.values(w.province.damageAtSea).find(d=>d.fromWing&&!d.rescued&&d.crew>1)
 assert.ok(d)
 p.travel=null
 Object.assign(p.ship,survivors(d,w.time),{speed:0,sway:0})
 const old=g.factionStanding(p,d.fromWing).mood
 tickWrecks(g);tickWrecks(g)
 assert.equal(g.factionStanding(p,d.fromWing).mood,old+8)
 assert.match(w.rumours[0].text,/First fished/)
})
test('two helms of the same clan may answer opposite hails without enlisting a third, even on reload',()=>{
 const {g,p,b,w,f}=lake(),q=sail(g,'Other'),third=sail(g,'Witness')
 w.clans=[{id:8,with:[p.id,q.id,third.id],lead:p.id,asked:[]}]
 for(const [i,o] of [p,q].entries()){
  const lead=f.enemies.find(e=>e.battle?.side===i&&!e.post)
  Object.assign(o.ship,{x:lead.x,z:lead.z+52})
  const id=battleOffer(f,o).id
  act(g,o,'war',id);act(g,o,'war',id)
  assert.equal(b.hands[o.id].side,i)
 }
 assert.equal(g.factionStanding(p,'chain').mood,6)
 assert.equal(g.factionStanding(q,'chain').mood,-5)
 assert.equal(g.factionStanding(third,'chain').mood,0)
 const copy=new World(JSON.parse(JSON.stringify(g.save())))
 assert.equal(copy.factionStanding(p,'chain').mood,6)
 assert.equal(copy.w.fleet.battle.hands[q.id].side,1)
 assert.equal(copy.w.fleet.enemies.filter(e=>e.battle).length,6)
 for(const [k,o] of [p,q,third].entries())Object.assign(o.ship,{x:b.x+(k-1)*60,z:b.z+5})
 const before=third.ship.hp
 w.time+=60
 const salvos=[]
 for(let i=0;i<220;i++){
  run(g,1)
  for(const shot of f.shots)if(shot.battle&&shot.rival>0)salvos.push([f.enemies.find(e=>e.id===shot.id)?.battle?.side,shot.rival])
 }
 assert.ok(salvos.some(([i,id])=>i===1&&id===p.id)&&salvos.some(([i,id])=>i===0&&id===q.id))
 assert.ok(salvos.every(([i,id])=>id===[q.id,p.id][i]))
 assert.equal(third.ship.hp,before)
 assert.equal(b.hands[third.id],undefined)
})
test('the patrol station stays vacant while the fleet is away, with one loss and one price change offstage',()=>{
 const g=new World(),p=sail(g,'Away',31700,1150),{w}=g,f=w.fleet
 const before=JSON.stringify(p.ships)
 w.time=3050
 tickPatrols(g,[p.ship])
 assert.equal(f.battle.kind,0)
 assert.ok(!f.enemies.some(e=>e.battle||e.hunt==='gate'))
 w.time+=260
 const calm=pays(w,'tarn','cloth',100)
 tickPatrols(g,[p.ship])
 assert.ok(f.wrecks.length===1&&Object.values(f.hunts).some(o=>o.due>w.time))
 assert.ok(pays(w,'tarn','cloth',100)>calm)
 assert.equal(f.havens['haven-penny'].colours,'chain')
 assert.equal(JSON.stringify(p.ships),before)
 w.time+=2;tickPatrols(g,[p.ship])
 assert.equal(f.wrecks.length,1)
 assert.ok(!f.battle)
})
test('board a disabled leader through the helm and read the papers to stop both sides',()=>{
 const {g,p,w,f}=lake()
 run(g,1540)
 const e=f.enemies.find(e=>e.name==='The Tongs')
 Object.assign(p.ship,{x:e.x+14,z:e.z,order:'steel'})
 act(g,p,'board',e.id);act(g,p,'marines')
 assert.ok(e.lock)
 for(let i=0;i<350&&p.ship.board;i++){
  const choice=p.ship.board.stance
  g.action(p,{type:'navy',op:'fight',choice})
  run(g,1)
 }
 assert.ok(f.battle.hands[p.id].papers)
 use(g,p);run(g,12)
 assert.ok(!f.battle&&g.companyStanding('chain','grubb').truce>w.time)
 assert.ok(w.market.tarn.cloth[0]<0)
 assert.ok(w.rumours.some(o=>o.text.includes('First read both sheets')))
})
test('only company freight can be cut out and brought clear, once',()=>{
 const {g,p,w,f,b}=lake(),s=p.ship
 Object.assign(s,{x:b.boat.x,z:b.boat.z,speed:0,sway:0})
 const id=battleOffer(f,p).id
 act(g,p,'war',id)
 assert.equal(b.thief,p.id)
 for(let k=0;k<60&&!b.taken;k++){s.z-=2;run(g,1)}
 assert.ok(b.taken)
 act(g,p,'war',id)
 assert.equal(g.factionStanding(p,'chain').mood,-14)
 assert.equal(g.factionStanding(p,'grubb').mood,-14)
 assert.equal(w.rumours.filter(o=>o.text.includes('made off')).length,1)
})
test('a real cripple follows the hawser clear and can only earn thanks once',()=>{
 const {g,p,b,f}=lake(),s=p.ship
 run(g,1550)
 const e=f.enemies.find(o=>o.name==='Latch')
 Object.assign(s,{x:e.x,z:e.z+25,speed:0,sway:0})
 use(g,p)
 assert.equal(e.battle.tug,p.id)
 for(let k=0;k<240&&!e.battle.saved;k++){s.z+=1.5;run(g,1)}
 assert.ok(e.battle.saved&&range(e,b)>=240)
 assert.equal(g.factionStanding(p,'grubb').mood,14)
})
test('bearing ice puts the same companies on foot beside a cuttable freight sledge',()=>{
 const g=new World(),{w}=g,p=g.add('ice','Ice'),calls=[]
 g.emit=o=>{if(o.call)calls.push(o.call.text)}
 w.time=3050;w.yearStart=yearStartFor(w.time,1,7)
 iceClock(g.atlas,w,plot)
 p.travel={x:19400,z:-6500,y:iceHeight,yaw:0,pitch:0,steps:0}
 g.marches.active.set(p.id,{...p,...p.travel})
 for(let k=0;k<1020;k++){run(g,1);tickCombat(g.marches)}
 assert.match(calls[0],/sledge/)
 const b=w.fleet.battle,men=w.province.enemies.filter(e=>e.battle)
 assert.ok(b.ice&&!w.fleet.enemies.some(e=>e.battle))
 assert.ok(men.length===6&&men.some(e=>e.hp<e.full)&&men.every(e=>e.y===iceHeight))
 Object.assign(p.travel,{x:men[2].x,z:men[2].z})
 const hail=battleOffer(w.fleet,p,men)
 assert.match(hail.text,/Chain Gang/)
 g.action(p,{type:'war',id:hail.id})
 assert.equal(b.hands[p.id].side,0)
 Object.assign(p.travel,b.boat)
 g.action(p,{type:'war',id:battleOffer(w.fleet,p).id})
 assert.equal(b.thief,p.id)
 for(let k=0;k<140&&!b.taken;k++){p.travel.x+=.5;run(g,1)}
 assert.ok(b.taken)
})
test('the rivals go on without a witness on a standing lake and never enlist a warrant',()=>{
 const g=new World(),{w}=g,f=w.fleet
 g.alone=true
 const warrant={id:-999,warrant:99,hp:20,active:true,x:19400,z:-6500}
 f.enemies.push(warrant)
 w.time=3050;tickPatrols(g,[])
 assert.equal(f.battle.kind,0)
 assert.deepEqual(f.enemies,[warrant])
 w.time+=254;tickPatrols(g,[])
 assert.equal(f.battle,undefined)
 assert.deepEqual(f.enemies,[warrant])
 assert.equal(f.wrecks.length,1)
})
test('after sailing away the same crews return with their wounds and the same two allies',()=>{
 const {g,f,w,p,b}=lake(),q=sail(g,'Second')
 const lead=f.enemies.find(e=>e.name==='The Tongs')
 for(const o of [p,q]){
  Object.assign(o.ship,{x:lead.x+32,z:lead.z-47})
  use(g,o)
  assert.equal(b.hands[o.id].side,0)
 }
 lead.hp-=41
 const away={x:100,z:100}
 for(const o of [p,q])Object.assign(o.ship,away)
 w.time+=30;tickPatrols(g,[])
 assert.ok(!f.enemies.some(e=>e.battle))
 Object.assign(q.ship,{x:b.x,z:b.z})
 w.time+=16;tickPatrols(g,[q.ship])
 assert.equal(f.enemies.find(e=>e.id===lead.id).hp,lead.hp)
 assert.equal(new Set(f.enemies.filter(e=>e.battle).map(e=>e.id)).size,6)
 assert.equal(g.factionStanding(q,'chain').mood,6)
})
test('claims divert the meeting, night and an existing truce stop it without taking a hull',()=>{
 const g=new World(),{w}=g,p=sail(g,'Resident'),f=w.fleet
 w.province.holds=[{x:19400+490,z:-6500,owner:p.id}]
 w.time=3050;tickPatrols(g,[p.ship])
 assert.notEqual(f.battle?.kind,0)
 const h=lake()
 h.g.companyEvent('chain','grubb','peace')
 run(h.g,12)
 assert.ok(!h.f.battle&&!h.f.wrecks.length)
 const l=lake()
 l.w.time=2400+1450;tickPatrols(l.g,[l.p.ship])
 assert.ok(!l.f.battle&&!l.f.wrecks.length)
 assert.match(l.w.rumours[0].text,/Night/)
})
test('a borrowed flag fools the guards until their lookout can read the stern',()=>{
 const {g,p,b,f}=lake(),s=p.ship
 s.ensign='elf';s.name='First Light'
 Object.assign(s,{x:b.boat.x,z:b.boat.z,speed:0,sway:0})
 use(g,p)
 run(g,4)
 assert.equal(b.hands[p.id].wanted,undefined)
 run(g,46)
 assert.ok(b.hands[p.id].wanted&1)
 assert.equal(f.battle.thief,p.id)
})
test('all four skippers have exact pending takes for the battle and the replies',async()=>{
 const {script,unspoken}=await import('../tools/audio/script.mjs')
 const rows=script().filter(r=>r.id.startsWith('battle.'))
 assert.equal(new Set(rows.map(r=>r.clips[0].who)).size,4)
 assert.ok(rows.some(r=>r.clips[0].text.includes('reflection')))
 for(const r of rows)assert.ok(unspoken.test(r.id),r.id)
})
test('a real weather front interrupts the wedding before anyone collects the price of a wreck',()=>{
 const g=new World(),p=sail(g,'Watch',24100,1760),{w}=g
 w.time=7850
 tickPatrols(g,[p.ship])
 assert.equal(w.fleet.battle.kind,1)
 for(let i=0;i<220&&w.fleet.battle;i++){w.time++;tickPatrols(g,[p.ship])}
 assert.ok(!w.fleet.battle&&!w.fleet.wrecks.length)
 assert.match(w.rumours[0].text,/Weather/)
})

test('a watcher inside 600 m draws the two lines into the same view without snapping a hull sideways',()=>{
 const {g,p,b,f}=lake(20500)
 p.ship.x=b.x+620;p.ship.z=b.z
 run(g,830)
 assert.equal(b.closeAt,undefined)
 p.ship.x=b.x+595
 const span=()=>Math.max(...f.enemies.filter(e=>e.battle).map(e=>range(e,b)))
 const wide=span()
 run(g,10)
 assert.ok(b.closeAt>=83)
 assert.ok(Math.abs(wide-span())<3)
 run(g,200)
 assert.ok(f.enemies.filter(e=>e.battle).length>=5)
 assert.ok(span()<wide*.8)
})
