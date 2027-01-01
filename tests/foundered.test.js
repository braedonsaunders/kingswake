// Losing a ship, and a handful of other things that used to go wrong quietly.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy} from '../server/navy.js'
import {ashore} from '../server/expedition.js'
import {signOn} from '../server/mates.js'
import {stride,nearbyGround} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {echoes,hearsay} from '../shared/echoes.js'
import {crowns} from '../shared/purse.js'
import {walled} from '../shared/sightline.js'

function sinking(more=()=>{}){
 const news=[],w=new World(null,()=>{}),p=w.add('one','Rowan'),s=p.ship
 w.emit=e=>news.push(e)
 p.travel=null;p.atYard=false
 Object.assign(s,{active:true,anchor:false,sail:0,canvas:0,x:-14000,z:-2200,speed:0,grace:1e9,ambush:1e9,hp:0});p.gold=60
 more(p,s,w)
 for(let i=0;i<400&&!news.some(e=>e.type==='foundered');i++){w.w.time+=.1;tickNavy(w)}
 return {w,p,s,news,card:news.find(e=>e.type==='foundered')}
}
test('a ship that goes down is explained to the people who were in her',()=>{
 const {card,p,s,w}=sinking()
 assert.ok(card,'no word of it');assert.equal(card.only,p.id);assert.equal(card.ship,s.name)
 assert.equal(card.cost,8);assert.equal(p.gold,52);assert.ok(card.port)
 assert.ok(s.hp>0)
})
test('the ferryman is paid once, and never again',()=>{
 const {card,w,p}=sinking(p=>{p.keeps=[...p.keeps||[],'fare']})
 assert.equal(card.cost,0);assert.equal(card.free,true);assert.equal(p.gold,60)
})
test('nobody fires on the ship of somebody who is up in the air',()=>{
 for(const soar of [false,true]){
  const {p,w,s}=sinking((p,s)=>{s.hp=90;if(soar)p.soar={hp:100,food:100}})
  const had=w.w.fleet.enemies.length;s.ambush=w.w.time
  for(let i=0;i<300;i++){w.w.time+=.1;tickNavy(w)}
  if(soar)assert.equal(w.w.fleet.enemies.filter(e=>e.hp>0&&e.target===s.id).length,0,'hunted '+had)
  if(soar)assert.equal(s.hp,90);assert.ok(p)
 }
})
test('shoulders stay out of the quay wall in every town',()=>{
 const w=new World(null,()=>{}),a=w.atlas,v=w.w.province
 for(const port of a.ports){
  const t=district(a,port)
  // Along the foot of the quay, pushing at the wall the whole way.
  for(let x=-34;x<=34;x+=4){
   const from=t.world(x,16),q={x:from.x,z:from.z,y:-9,yaw:0,pitch:0,steps:0},to=t.world(x,-6)
   q.y=Math.max(nearbyGround(a,q,q.x,q.z,v),-.59);if(!Number.isFinite(q.y))continue
   const d=Math.hypot(to.x-q.x,to.z-q.z)
   for(let k=0;k<160;k++)stride(a,q,(to.x-from.x)/d*4.3,(to.z-from.z)/d*4.3,.033,v)
   const p=t.local(q.x,q.z)
   for(let i=0;i<8;i++){const b=p.x+.36*Math.sin(i*Math.PI/4),c=p.z+.36*Math.cos(i*Math.PI/4)
    if(t.reserved(b,c)&&!t.reserved(p.x,p.z))assert.ok(t.ground(b,c)<q.y+1.3||t.ground(b,c)<q.y+.6,port.id+' '+x+' '+(t.ground(b,c)-q.y).toFixed(2))}
  }
 }
})
test('every stone has its own rumour',()=>{
 const said=echoes.filter(e=>!e.kept).map(hearsay);assert.ok(said.every(Boolean));assert.equal(new Set(said).size,said.length)
})
test('words do not go through a wall, but they do go through a door',()=>{
 const w=new World(null,()=>{}),t=district(w.atlas,w.atlas.ports.find(p=>p.id==='west')),inn=t.lots.find(l=>l.room)
 const at=(x,z)=>{const c=Math.cos(inn.a||0),s=Math.sin(inn.a||0);return t.world(inn.x+x*c+z*s,inn.z-x*s+z*c)}
 const inside=at(0,0),front=at(0,inn.d/2+1.5),side=at(inn.w/2+1.5,0)
 assert.equal(walled(t,inside,front),false,'the open door')
 assert.equal(walled(t,inside,side),true,'the side wall')
 assert.equal(walled(t,inside,at(1,1)),false,'one room')
})
test('whole amounts display in silver',()=>{assert.equal(crowns(1),'10 silver');assert.equal(crowns(0),'0 silver');assert.equal(crowns(12),'120 silver')})

test('a passenger aboard goes through the same rescue as the captain and is not split onto the pier',()=>{
 const news=[],w=new World(null,()=>{}),a=w.add('one','Rowan'),b=w.add('two','Iris'),s=a.ship
 w.emit=e=>news.push(e)
 a.shipless=false;b.shipless=false;a.gold=60;b.gold=60
 Object.assign(s,{active:true,anchor:false,sail:0,canvas:0,x:-14000,z:-2200,speed:0,grace:1e9,ambush:1e9,hp:10,port:'west'})
 a.travel=null;a.atYard=true
 signOn(w,b,{id:a.id})
 // Passenger returned from boarding or cast off (atYard=false) and opened a page (paused=true).
 b.atYard=false;w.helms.get(b.id).paused=true
 s.hp=0
 for(let i=0;i<400&&s.active;i++){w.w.time+=.1;tickNavy(w)}
 const cards=news.filter(e=>e.type==='foundered').map(e=>e.only).sort()
 assert.deepEqual(cards,[a.id,b.id])
 assert.equal(a.atYard,true);assert.equal(b.atYard,true)
 assert.equal(w.helms.get(b.id).paused,false)
 assert.equal(ashore(w,a),false);assert.equal(ashore(w,b),false)
 assert.equal(b.travel,null)
})
