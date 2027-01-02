import {setRank} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {homeAt,yardAt,farmBlocked} from '../shared/farms.js'
import {family,jobOf,pickings,mowPoint,hayBed,ladder,homeById,nextDoor,indoors} from '../shared/farmFolk.js'
import {walkable,nearbyGround,outpostError} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {groveCell,spacing} from '../shared/grove.js'
import {hurry} from '../server/townLife.js'
import {DAY} from '../shared/quayRooms.js'

const land=new World().atlas,all=[];for(let i=-245;i<=245;i++)for(let j=-50;j<=50;j++){const h=homeAt(land,i,j);if(h)all.push(h)}
const some=all.filter((_,i)=>i%19===0)
const make=()=>{
 const world=new World(),p=world.add('a'.repeat(64),'Rowan'),events=[];world.emit=e=>events.push(e);world.w.time=600
 const stand=(x,z,who=p)=>{who.travel={x,z,y:nearbyGround(land,{x,z,y:land.height(x,z)+.4},x,z,world.w.province),yaw:0,pitch:0,steps:0}}
 return {world,p,w:world.w,events,stand,act:(a,who=p)=>{events.length=0;world.action(who,{type:'farm',...a});return events.filter(e=>e.type==='farm')}}
}
test('farms stand on the clay, out of the way of everything that was there before them',()=>{
 assert.ok(all.length>500&&all.length<1100,String(all.length))
 for(const h of all){
  assert.equal(land.country.kind(h.x,h.z),5);assert.ok(!reserveAt(h.x,h.z),h.id);assert.ok(land.height(h.x,h.z)>.5,h.id) // the survey puts one lot on the low flats, 0.6 m up
  assert.ok(land.ports.every(p=>Math.hypot(p.landX-h.x,p.landZ-h.z)>400),h.id)
  assert.equal(homeById(land,h.id),h)
 }
})
test('one can walk in from the road, up to the house, through the barn and out at the back',()=>{
 for(const h of some){
  const q={...h.at(0,33),y:0};q.y=land.height(q.x,q.z);let steps=0
  const to=(p,name)=>{for(let k=0;k<400;k++){const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz);if(l<.15)return;const x=q.x+dx/l*Math.min(l,.2),z=q.z+dz/l*Math.min(l,.2);assert.ok(walkable(land,q,x,z,{builds:[],felled:{}}),h.id+' on the way to '+name+' '+JSON.stringify([x-h.x,z-h.z,h.m,h.f]));q.y=nearbyGround(land,q,x,z,{builds:[]});q.x=x;q.z=z;steps++}assert.fail(name)}
  const barn=(u,v)=>{const b=h.parts.barn;return {x:b.x+h.c*u+h.s*v,z:b.z-h.s*u+h.c*v}},house=(u,v)=>{const b=h.parts.house;return {x:b.x+h.c*u+h.s*v,z:b.z-h.s*u+h.c*v}}
  to(h.at(h.m*-2.4,16),'the yard');to(house(0,8),'the steps');to(house(0,4.1),'the door');assert.ok(Math.abs(q.y-h.parts.house.y)<.1,h.id+' gallery');to(house(2.6,4.15),'the chair');to(house(0,4.1),'the door');to(house(0,8),'the steps')
  to(h.at(h.m*-2.4,16),'the yard');to(h.at(h.m*3,1.6),'the well');to(barn(0,8),'the barn');to(barn(0,3.6),'the floor');assert.ok(Math.abs(q.y-h.parts.barn.y)<.05,h.id+' barn floor');to(barn(-1.6,3.4),'the hay');to(barn(0,3),'the floor');to(barn(0,-6),'the field')
 }
})
test('no tree comes up in a yard, and nobody founds a town on somebody’s kitchen garden',()=>{
 for(const h of some.slice(0,16)){
  const i0=Math.floor(h.x/spacing),j0=Math.floor(h.z/spacing),r=Math.ceil(24/spacing);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const n=groveCell(land,i0+i,j0+j);if(n?.type==='tree'&&yardAt(land,n.x,n.z,-9))assert.fail(h.id+' has a '+n.name+' in the yard')}
  assert.ok(outpostError({builds:[],holds:[]},land,{kind:'camp',x:h.x+18,z:h.z,r:0}),h.id)
 }
})
test('a farm has a family, something to say and a neighbour',()=>{
 for(const h of all){const f=family(h);assert.ok(f.man&&f.wife&&f.kid&&f.elder&&f.before&&f.hers&&f.gossip);for(const l of Object.values(f.says))assert.ok(l.length===2&&l.every(s=>s.length<230))}
 assert.equal(nextDoor({x:0,z:0},{x:400,z:0,look:1}),'East of here, the yellow house');assert.equal(nextDoor({x:0,z:0},{x:0,z:-400,look:2}),'North of here, the blue house')
 assert.ok(indoors(1700)&&!indoors(600)&&!indoors(2390)&&indoors(2200))
})
test('five sheaves under a roof before it rains, by two people',()=>{
 const {world,w,p,act,stand}=make(),h=all.find(h=>jobOf(land,h,0)==='sheaves'),o=world.add('b'.repeat(64),'Wren'),gold=p.gold
 stand(h.x,h.z);stand(h.x+1,h.z,o)
 assert.equal(act({op:'meet'})[0].n,1);assert.equal(act({op:'meet'}).length,0)
 assert.equal(act({op:'help'})[0].kind,'sheaves');act({op:'help'},o);p.food=20;setRank(p,'gathering',90)
 const list=pickings(land,h);assert.ok(list.length>=7);const m=mowPoint(h);let last
 for(let n=0;n<5;n++){
  const who=n%2?o:p,t=list[n]
  stand(h.x,h.z,who);if(Math.hypot(t.x-h.x,t.z-h.z)>5)assert.equal(act({op:'take',k:t.k},who).length,0,'from across the yard')
  stand(t.x+1.2,t.z,who);assert.equal(act({op:'take',k:t.k},who)[0].op,'take');assert.equal(who.farm.carry,t.kind);assert.equal(act({op:'take',k:list[n+1].k},who).length,0,'two at once')
  assert.ok(!farmBlocked(land,t.x,t.z,land.height(t.x,t.z),w.province),'what is gone is in nobody’s way')
  assert.equal(act({op:'put'},who).length,0,'out in the field');stand(m.x,m.z,who);last=act({op:'put'},who)
  if(!n)assert.equal(p.food,32)
  assert.equal(last[0].op,n<4?'put':'over')
 }
 assert.equal(last.length,2,'both are thanked');assert.ok(p.gold>gold+20&&p.food>=60&&!p.farm&&!o.farm);assert.equal(p.farms.n,1)
 assert.equal(act({op:'help'}).length,0,'enough for one day')
 w.time+=DAY;assert.equal(act({op:'help'})[0].op,'start')
})
test('five hens, supper once a day, and a night in the hay',()=>{
 const {world,w,p,act,stand}=make(),h=all.find(h=>jobOf(land,h,0)==='hens');stand(h.x,h.z);act({op:'help'})
 for(let k=0;k<5;k++){w.time+=2;assert.equal(act({op:'hen',k:4-k})[0].op,k<4?'put':'over');if(k<4){w.time+=2;assert.equal(act({op:'hen',k:4-k}).length,0,'caught already')}}
 p.food=10;assert.equal(act({op:'eat'})[0].op,'ate');assert.equal(p.food,55);assert.equal(act({op:'eat'}).length,0)
 const b=hayBed(h);stand(b.x,b.z);act({op:'bed'});assert.ok(!p.resting,'not at noon');w.time=1600;act({op:'bed'});assert.equal(p.resting,'farm:'+h.id);assert.ok(world.rest)
 for(let i=0;i<900&&p.resting;i++)for(let k=hurry(world);k--;)world.tick();assert.ok(!p.resting);assert.ok(w.time%DAY<200)
})
test('whoever walks off with an armful puts it down',()=>{
 const {world,w,p,act,stand}=make(),h=all.find(h=>jobOf(land,h,0)==='sheaves'),t=pickings(land,h)[0];stand(h.x,h.z);act({op:'help'});stand(t.x,t.z);act({op:'take',k:t.k});assert.equal(w.province.farms[h.id].gone.length,1)
 stand(h.x+700,h.z);for(let i=0;i<400&&p.farm;i++)world.tick();assert.ok(!p.farm);assert.equal(w.province.farms[h.id].gone.length,0)
 assert.ok(!('farms' in JSON.parse(JSON.stringify(world.snap())).players[0]),'the book of farms stays at home')
 assert.ok(ladder[3].gold<ladder[12].gold)
})
