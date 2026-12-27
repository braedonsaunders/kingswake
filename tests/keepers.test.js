// The people behind the bars, and the people behind the doors.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {barOf} from '../server/keepers.js'
import {keepers,keeperOf,prices,wellFed} from '../shared/keepers.js'
import {homes,kinds,places,about,knockable,step} from '../shared/doors.js'
import {squareOf} from '../shared/squares.js'
import {ports} from '../shared/harbors.js'
import {district} from '../shared/streets.js'
import {siteById} from '../shared/sites.js'
import {quests,hospitality} from '../shared/quests.js'
const DAY=2400
function inn(id='west',gold=100,more=()=>{}){
 const heard=[],world=new World(null,m=>heard.push(m)),p=world.add('a','Iris'),w=world.w,d=district(world.atlas,ports.find(p=>p.id===id)),bar=barOf(d)
 p.ship.active=false;p.travel={x:bar.x,z:bar.z+1.5,y:bar.y,yaw:0,pitch:0,steps:0};w.stock.gold=gold;w.time=900;more(world,p)
 return {world,w,p,d,bar,heard,act:(op,o={})=>world.action(p,{type:'inn',op,...o}),got:op=>heard.filter(m=>m.type==='inn'&&m.op===op),said:()=>heard.filter(m=>m.type==='notice').at(-1)?.text}
}
test('every town has a bar and somebody of its own behind it',()=>{
 assert.equal(keepers.length,ports.length)
 assert.equal(new Set(keepers.map(k=>k.name)).size,ports.length)
 const {world}=inn()
 for(const p of ports){const k=keeperOf(p.id);assert.ok(k&&barOf(district(world.atlas,p)),p.id);for(const f of ['dish','hello','house','eat','bed','round'])assert.ok(k[f],p.id+' '+f);assert.ok(k.again.length>1)}
})
test('a meal is paid for once and does what it says',()=>{
 const t=inn('oak',10);t.p.hp=30;t.p.food=12
 t.act('meal');assert.equal(t.p.hp,100);assert.equal(t.p.food,100);assert.equal(t.w.stock.gold,10-prices.meal);assert.equal(t.p.fed,900+wellFed)
 t.act('meal');assert.equal(t.w.stock.gold,10-prices.meal,'nobody pays for a meal they cannot eat')
 t.p.hp=20;t.w.stock.gold=1;t.act('meal');assert.equal(t.p.hp,20);assert.match(t.said(),/3 crowns/)
})
test('whoever has done the town a good turn sleeps there once for nothing',()=>{
 const t=inn('west',10,(w,p)=>{w.w.time=1500;p.quests??={done:{},rev:0};p.quests.done??={};p.quests.done[Object.keys(quests).find(id=>quests[id].pages.start.at.startsWith('west.'))]='end'})
 t.act('bed');assert.equal(t.w.stock.gold,10,'the bed was charged for');assert.ok(t.p.quests.stays.includes('west'))
 assert.ok(!hospitality(t.p.quests,'west'),'and only the once')
})
test('nothing is sold through the wall, to a swimmer or to somebody the watch wants',()=>{
 const t=inn();t.p.hp=30
 t.p.travel.x+=20;t.act('meal');assert.equal(t.p.hp,30);t.p.travel.x-=20
 t.p.travel.swim=true;t.act('meal');assert.equal(t.p.hp,30);t.p.travel.swim=false
 t.p.justice={level:2,until:0};t.act('meal');assert.equal(t.p.hp,30);assert.match(t.said(),/watch/)
})
test('a bed lasts until the hour that was asked for',()=>{
 for(const [till,hour] of [['dawn',34],['dusk',1300]]){
  const t=inn();t.act('bed',{till});assert.equal(t.p.resting,'inn:west');assert.equal(((t.world.rest.till%DAY)+DAY)%DAY,hour)
  t.act('up');assert.equal(t.p.resting,undefined);assert.ok(!t.world.rest)
 }
 const t=inn();t.w.time=1290;t.act('bed',{till:'dusk'});assert.equal(t.p.resting,undefined);assert.equal(t.w.stock.gold,100)
})
test('two in an inn sleep when both of them do',()=>{
 let q;const t=inn('west',100,(world,p)=>{q=world.add('b','Gareth');q.ship.active=false;q.travel={...p.travel}})
 t.act('bed');assert.ok(!t.world.rest);assert.match(t.said(),/Gareth/)
 t.world.action(q,{type:'inn',op:'bed'});assert.ok(t.world.rest)
})
test('there are two pieces of news a day, and each is new',()=>{
 const t=inn();t.act('news');t.act('news');t.act('news')
 const n=t.got('news').map(m=>m.news);assert.equal(n.length,2);assert.equal(new Set(n).size,2);assert.equal(t.got('dry').length,1)
 for(const id of n)if(id[0]!=='~')assert.ok(siteById.get(id)?.rumour,id)
 t.w.time+=DAY;t.act('news');assert.equal(t.got('news').length,3)
})
test('a round is bought once a day and everybody in the room has one',()=>{
 let q;const t=inn('west',100,(world,p)=>{q=world.add('b','Gareth');q.ship.active=false;q.travel={...p.travel,x:p.travel.x+2}})
 t.act('round');assert.equal(t.w.stock.gold,100-prices.round);assert.ok(q.fed>900&&t.p.fed>900);assert.ok(t.heard.some(m=>m.op==='cheer'&&!m.only))
 t.act('round');assert.equal(t.w.stock.gold,100-prices.round)
})
test('somebody answers at every door',()=>{
 const {world}=inn(),seen=new Set()
 for(const p of ports)for(const l of district(world.atlas,p).lots.filter(knockable)){const who=about(l);assert.ok(who?.lines.length===3&&who.night,p.id);seen.add(who)}
 for(const k of kinds)assert.ok(seen.has(homes[k]),'nobody anywhere is '+k)
 assert.ok(places.shop&&places.hall)
})
test('every square has something in it that can be read',()=>{
 const {world}=inn()
 for(const p of ports){assert.ok(district(world.atlas,p).lots.find(l=>l.type==='well'),p.id);const q=squareOf(p.id);assert.ok(q?.verb&&q.lines.length===2,p.id)}
})
test('the loaf on the sill is one a day, and only from her',()=>{
 const t=inn('white'),l=t.d.lots.find(l=>knockable(l)&&about(l)===homes.gran),s=step(l),at=t.d.world(s.x,s.z),n=t.w.stock.food
 t.act('sill',{seed:l.seed});assert.equal(t.w.stock.food,n,'not from the inn')
 Object.assign(t.p.travel,{x:at.x,z:at.z,y:l.y});t.act('sill',{seed:l.seed});assert.equal(t.w.stock.food,n+1)
 t.act('sill',{seed:l.seed});assert.equal(t.w.stock.food,n+1);t.w.time+=DAY;t.act('sill',{seed:l.seed});assert.equal(t.w.stock.food,n+2)
 const other=t.d.lots.find(l=>knockable(l)&&about(l)!==homes.gran);t.w.time+=DAY;t.act('sill',{seed:other.seed});assert.equal(t.w.stock.food,n+2)
 t.act('sill',{seed:'x'});t.act('sill')
})
