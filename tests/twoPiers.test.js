import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {berthKey} from '../shared/flotilla.js'
import {gangway} from '../shared/gangway.js'
import {tickNavy} from '../server/navy.js'
import {build,westSlip,commission} from '../server/flotilla.js'
import {mooring} from '../shared/harbours.js'
import {plot,range,maxDock} from '../shared/navy.js'
import {helm} from './helm.js'
const go=(w,p,op,a={})=>w.action(p,{type:['board','cast'].includes(op)?'expedition':'navy',op,rev:p.ship.rev,...a})
const tick=w=>{w.w.time+=.1;tickNavy(w)}
test('a crew returning with the pot can dock with both Still Water slips full',()=>{
 const w=new World(),a=w.add('1','Aster'),b=w.add('2','Birch')
 const west=w.atlas.ports.find(o=>o.id==='west'),s=b.ship
 const skiff=build(a,{hull:'skiff',name:'Thumb Knot'},west)
 skiff.second=true
 Object.assign(skiff,mooring(west,skiff,w.atlas))
 skiff.goods.fish=4
 a.ships.push(skiff)
 const other={x:a.ship.x,z:a.ship.z}
 b.travel=null
 Object.assign(s,{active:true,anchor:true,x:-34548,z:4594,yaw:.5})
 westSlip(w,s,west)
 assert.ok(!skiff.waiting,'leave an unrelated captain’s spare alone')
 w.action(a,{type:'mate',op:'join',id:b.id})
 assert.equal(a.mate,b.id)
 go(w,b,'dock')
 assert.ok(s.pilotage||s.turnIn)
 assert.ok(skiff.rented&&skiff.waiting)
 assert.equal(skiff.goods.fish,4)
 assert.equal(range(a.own,other),0)
 for(let i=0;i<2500&&(s.pilotage||s.turnIn);i++)tick(w)
 assert.ok(!s.active&&s.port==='west')
 assert.ok(range(skiff,s)>20)
})
test('two Daybreaks can be bought, boarded and cast off without sharing a slip',()=>{
 const w=new World(),a=w.add('1','Aster'),b=w.add('2','Birch')
 assert.notEqual(berthKey(a.ship),berthKey(b.ship))
 assert(range(a.ship,b.ship)>13)
 for(const p of [a,b]){
  const g=gangway(w.atlas,w.w.province,p.ship)
  assert(g.at.clear)
  Object.assign(p.travel,g.foot)
  go(w,p,'board')
  assert(p.travel.aboard)
 }
 const next=new World(JSON.parse(JSON.stringify(w.save())))
 for(const p of [b,a]){
  const q=next.add(p===a?'1':'2',p.name)
  assert(range(q.ship,p.ship)<.01)
 }
 for(const p of [a,b]){
  helm(p);go(w,p,'cast')
  assert(p.ship.pilotage)
  for(let i=0;i<500&&p.ship.pilotage;i++){tick(w);assert(range(a.ship,b.ship)>6)}
  assert(p.ship.active&&!p.ship.pilotage)
 }
})
test('a complete passage to Lothalen leaves the spare hull in its rented mooring',()=>{
 const w=new World(),p=w.add('1','Oar'),s=p.ship
 p.shipless=false;p.gold=2000;p.travel=null;p.atYard=true;w.w.time=575
 // The elves have already opened the channel at Warren Bay.
 p.jobs.warren=true
 commission(w,p,{name:'Dancer',hull:'trader',fit:s.fit})
 const spare=p.ships[0],start={...spare}
 assert(spare.rented&&spare.waiting)
 spare.goods.fish=19
 const target=w.atlas.ports.find(o=>o.id==='bell')
 helm(p);go(w,p,'cast')
 assert(s.pilotage)
 for(let i=0;i<1200&&s.pilotage;i++)tick(w)
 assert(s.active&&!s.pilotage)
 s.grace=1e8
 go(w,p,'route',{route:plot(w.atlas,s,target)});go(w,p,'pilot');go(w,p,'passage')
 assert(s.pilot)
 for(let i=0;i<16000&&s.pilot;i++)tick(w)
 assert(range(s,target)<maxDock,'remaining '+range(s,target))
 go(w,p,'dock')
 // The faster passage can now coincide with a scheduled packet.
 for(let i=0;i<2400&&s.turnIn;i++)tick(w)
 assert(s.pilotage)
 for(let i=0;i<1200&&s.pilotage;i++)tick(w)
 assert(!s.active&&s.port==='bell')
 assert.equal(range(spare,start),0)
 const next=new World(JSON.parse(JSON.stringify(w.save()))),other=next.add('1','Oar').ships[0]
 assert.equal(other.goods.fish,19)
 assert(other.rented&&range(other,start)<.01)
})

import {registerHooks} from 'node:module'
test('Fleet marks the plank on the other pier instead of sending for a ship already here',async t=>{
 const hooks=registerHooks({load(url,ctx,next){
  return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)
 }})
 t.after(()=>hooks.deregister())
 const {fleetMenu}=await import('../src/flotilla.js')
 const world=new World(),p=world.add('1','Aster'),s=world.add('2','Birch').ship
 const dock=gangway(world.atlas,world.w.province,s)
 world.w.province.berths=[{...s,owner:p.id}]
 const g={p,w:world.w,shore:world.atlas,walker:p.travel,players:[],townAt:()=>dock.at.D}
 let mark,html
 const menu=fleetMenu(g,{resume(){},escaped:v=>v,btn:v=>v,modal:(_,body)=>html=body,send:(_,o)=>mark=o})
 menu.open(s.uid)
 assert.match(html,/Mark plank/)
 assert.doesNotMatch(html,/Send for/)
 menu.choose('fleet-mark-'+s.uid)
 assert.equal(range(mark,dock.foot),0)
 g.walker=dock.foot
 menu.open(s.uid)
 assert.match(html,/Take out/)
 g.townAt=()=>null
 g.walker=p.travel
 menu.open(s.uid)
 assert.match(html,/Send for/)
})
