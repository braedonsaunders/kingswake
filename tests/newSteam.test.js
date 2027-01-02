import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {hulls,specs,sailing,drive,travelCredit} from '../shared/navy.js'
import {hullPlan,machinery,waysOut} from '../shared/hullDeck.js'
import {cabinOf,paceCabin} from '../shared/cabins.js'
import {buildLock} from '../shared/shipTrades.js'

const ships=['tug','liner']
test('The yard honours steam research, charges once and keeps the previous ship, hold and cabin',()=>{
 for(const hull of ships){
  const world=new World(),p=world.add('a','Nora'),s=p.ship,h=hulls[hull]
  s.port=hull==='tug'?'elm':'saint'
  p.travel=null;p.atYard=true;p.shipless=false;p.gold=1600
  s.furniture=[{id:88,kind:'lamp',x:.6,z:1,r:0,rev:2}];s.goods.wood=2
  const design={name:h.name,hull,fit:s.fit}
  const buy=()=>world.action(p,{type:'navy',op:'refit',design,rev:s.rev})
  assert.match(buildLock(world.w.workshop,s,design),/Research/);buy()
  assert.equal(s.hull,'swift');assert.equal(p.gold,1600)
  world.w.workshop.known[h.need]=true;buy()
  assert.equal(p.gold,1600-h.cost);assert.equal(s.hull,hull)
  assert.ok(!s.furniture);assert.equal(p.ships[0].furniture[0].id,88)
  assert.equal(p.ships[0].goods.wood,2)
  buy();assert.equal(p.gold,1600-h.cost)
  const v=specs(s),flow=sailing(s,500,v)
  assert.equal(flow.top,sailing(s,1000,v).top)
  Object.assign(s,{sail:3,anchor:false})
  for(let i=0;i<120;i++)drive(s,v,flow,.45,1/30)
  assert.ok(s.speed>1&&s.turn>0)
 }
 const h=hulls.tug
 assert.ok(travelCredit(h,7000)>1.35*travelCredit({...h,plant:null},7000))
})
test('The engine can be reached on foot, the boiler cannot be walked through, and the side wheels leave the plank clear',()=>{
 for(const hull of ships){
  const h=hulls[hull],{x,z,r,bore,open}=machinery(h),plan=hullPlan(hull)
  const side=plan.spots.filter(o=>Math.abs(o.z-z)<r&&Math.abs(o.x)<x&&o.l===0)
  for(const sign of [-1,1])assert.ok(side.some(o=>sign*o.x>0),h.name)
  assert.equal(plan.free(0,z,h.H),null)
  const lane=open?z+.92:z+r-.65
  const q={x:x+.32,z:lane,y:h.H}
  paceCabin(hull,q,-2*(x+.32),0,false,{hull})
  assert.ok(q.x<-x+.18,h.name+' walkway '+q.x)
  assert.ok(waysOut(hull).length)
  if(h.guard)assert.ok(waysOut(hull).every(o=>Math.abs(o-z)>5.8))
  assert.ok(cabinOf(hull).span>=0&&bore>0)
 }
})
