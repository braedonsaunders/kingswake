import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {berthKey} from '../shared/flotilla.js'
import {gangway} from '../shared/gangway.js'
import {tickNavy} from '../server/navy.js'
import {plot,range,maxDock} from '../shared/navy.js'
import {helm} from './helm.js'
const go=(w,p,op,a={})=>w.action(p,{type:['board','cast'].includes(op)?'expedition':'navy',op,rev:p.ship.rev,...a})
const tick=w=>{w.w.time+=.1;tickNavy(w)}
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
 go(w,p,'refit',{design:{name:'Dancer',hull:'trader',fit:s.fit}})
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
