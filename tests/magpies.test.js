import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {stolen,flights,flightAt,period,away,cargo} from '../shared/magpies.js'
import {range,specs,estimate,offset} from '../shared/navy.js'
import {district} from '../shared/streets.js'

const atlas=loadAtlas()
// Out on the lake, so far off the beam of the flight that is under way.
function out(k,far,t=200){
 const events=[],w=new World(undefined,e=>events.push(JSON.parse(JSON.stringify(e)))),p=w.add('one','Iris'),s=p.ship
 w.w.time=k*period+t;p.shipless=false
 const q=flightAt(atlas,w.w.time),at=offset(q,far,0)
 p.travel=null;p.atYard=false
 Object.assign(s,{active:true,anchor:false,sail:0,x:at.x,z:at.z,yaw:q.yaw,grace:1e9,ambush:1e9,total:0});w.helms.get(p.id).calm=0
 const pies=()=>w.w.fleet.enemies.filter(e=>e.pie!==undefined)
 return {w,p,s,events,pies,run(n){for(let i=0;i<n*10;i++)w.tick()},fat:()=>pies().find(e=>e.fat),news:()=>events.filter(e=>e.type==='magpie')}
}
test('everything stolen belongs to somebody, and every flight has water under it',()=>{
 for(const q of stolen)assert.ok(atlas.ports.some(p=>p.id===q.port),q.id)
 assert.equal(new Set(stolen.map(q=>q.port)).size,stolen.length)
 flights.forEach((_,k)=>{for(let t=0;t<away;t+=10){const q=flightAt(atlas,k*period+t);if(q.on)assert.ok(atlas.height(q.x,q.z)<-3,k+' '+t)}})
 assert.equal(flightAt(atlas,period-10).on,false)
})
test('they keep to the lane while nobody bothers them, and leave when it is time',()=>{
 const {w,s,pies,run,fat}=out(1,600);run(1);assert.equal(pies().length,2)
 for(let i=0;i<6;i++){run(20);const q=flightAt(atlas,w.w.time),b=offset(q,600,0);assert.ok(range(fat(),q)<130,'off the lane by '+range(fat(),q));assert.ok(pies().every(e=>!e.roused&&atlas.height(e.x,e.z)<-2));Object.assign(s,{x:b.x,z:b.z})}
 w.w.time=2*period-20;run(1);assert.equal(pies().length,0)
})
test('close to, they fight; taken whole, there is something in the hold that somebody misses',()=>{
 const {w,p,s,pies,run,fat,news}=out(1,250);run(2);assert.ok(fat().roused)
 s.hp=5000;assert.equal(estimate(s,{hull:'swift',fit:{...s.fit,paint:'pie'},name:'A'}),null)
 const e=fat();for(const o of pies())if(o!==e)o.hp=0;e.hp=specs(e).hp*.2;Object.assign(s,offset(e,30,0));run(.3);assert.ok(e.struck)
 w.action(p,{type:'navy',op:'board',rev:s.rev})
 w.action(p,{type:'navy',op:'marines',rev:s.rev});run(2.7)
 for(let i=0;i<8&&s.board;i++){s.crew=8;w.action(p,{type:'navy',op:'fight',rev:s.rev,choice:s.board.stance});run(1.1)}
 if(s.board){e.crew=0;run(5)}
 assert.equal(news()[0]?.op,'took');assert.deepEqual(p.hauled,['scales']);assert.equal(cargo(p).id,'cake')
 assert.ok(estimate(s,{hull:'swift',fit:{...s.fit,paint:'pie'},name:'A'}))
 // Not again on the same flight.
 run(3);assert.equal(pies().filter(e=>e.hp>0).length,0)
 const gold=p.gold,town=district(atlas,atlas.ports.find(q=>q.id==='cairn'));s.active=false
 p.travel={x:town.spawn.x,z:town.spawn.z,y:town.spawn.y,yaw:0,pitch:0,steps:0};run(1.2)
 assert.equal(news()[1]?.op,'back');assert.deepEqual(p.returned,['scales']);assert.equal(p.gold,gold+25)
 run(2);assert.equal(news().length,2)
})
test('sunk, it is all over the water',()=>{
 const {w,s,run,fat,news}=out(1,250);run(1);s.hp=5000;const e=fat();e.last=s.id;e.hp=.1;e.fire=9;run(.5)
 assert.equal(news()[0].op,'sank');assert.equal(w.w.fleet.wrecks.length,6)
})

test('one sighting for the whole flight and no more alarms once clear',()=>{
 const {w,s,pies,run}=out(1,250),alerts=[]
 w.msg=text=>alerts.push(text)
 run(2)
 assert.ok(pies().length>=2&&pies().every(o=>o.roused))
 Object.assign(s,offset(flightAt(atlas,w.w.time),1600,0))
 run(60)
 assert.ok(pies().every(o=>!o.roused))
 assert.equal(alerts.filter(t=>t==='The Magpies have seen you').length,1)
})
