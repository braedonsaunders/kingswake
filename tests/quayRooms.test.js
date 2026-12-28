import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {realmLand,stride} from '../shared/lakeside.js'
import {halls,loads,tilt,weights,shop,weighing,blowing,blown,riddles,onTable,offTable,surveyor,flagged,DAY} from '../shared/quayRooms.js'
import {gazette,papers} from '../shared/gazette.js'

const make=(id='west')=>{
 const world=new World(),p=world.add('a'.repeat(64),'Rowan'),events=[];world.emit=e=>events.push(e)
 const d=district(world.atlas,world.atlas.ports.find(k=>k.id===id)),l=d.lots.find(l=>l.hall),q=d.world(l.x,l.z+2);p.travel={x:q.x,z:q.z,y:l.y,yaw:0,pitch:0,steps:0}
 return {world,p,w:world.w,d,l,events,act:a=>{events.length=0;world.action(p,{type:'hall',...a});return events.find(e=>e.type==='hall')}}
}
test('every town has its open room, and nothing in it is out of reach',()=>{
 const world=new World(),chart=realmLand(world.atlas,[]),w={builds:[]}
 assert.equal(chart.ports.length,Object.keys(halls).length)
 for(const port of chart.ports){
  const d=district(chart,port),l=d.lots.find(l=>l.hall),h=halls[port.id];assert.ok(l&&h&&flagged[port.id],port.id)
  assert.equal(l.hall.kind,h.kind)
  // In at the door, on foot, and all the way round.
  const free=(x,z)=>{const p=d.world(l.x+x,l.z+z);return !d.blocked(p.x,p.z)},G=.2,seen=new Set(),key=(i,j)=>i+','+j,todo=[[0,Math.round((l.d/2+.6)/G)]]
  assert.ok(free(0,l.d/2+.6),port.id+' doorway')
  while(todo.length){const [i,j]=todo.pop(),k=key(i,j);if(seen.has(k)||Math.abs(i*G)>l.w/2||j*G>l.d/2+.7||j*G<-l.d/2||!free(i*G,j*G))continue;seen.add(k);todo.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
  const near=(x,z,r)=>[...seen].some(k=>{const [i,j]=k.split(',').map(Number);return Math.hypot(i*G-x,j*G-z)<r})
  assert.ok(seen.size>150,port.id+' has room to stand: '+seen.size)
  assert.ok(near(l.hall.keeper.x,l.hall.keeper.z,2.6),port.id+' keeper');for(const s of l.hall.solid)assert.ok(near(s.x,s.z,Math.max(s.w,s.d)/2+1.7),port.id+' '+JSON.stringify(s))
  // Nobody walks through the furniture, or the wall behind it.
  const p=d.world(l.x,l.z+l.d/2+1),e=d.world(l.x,l.z-20),n=Math.hypot(e.x-p.x,e.z-p.z),q={x:p.x,z:p.z,y:l.y,steps:0};for(let t=0;t<240;t++)stride(chart,q,(e.x-p.x)/n*4.4,(e.z-p.z)/n*4.4,1/60,w)
  assert.ok(d.local(q.x,q.z).z>l.z-l.d/2,port.id+' wall')
 }
})
test('four weights will weigh anything, in just one way',()=>{
 for(const l of loads){let n=0;for(let k=0;k<81;k++)if(!tilt(l.n,weights.map((_,i)=>Math.floor(k/3**i)%3-1)))n++;assert.equal(n,1,l.name)}
})
test('the model and the lake agree about where things are',()=>{
 for(const [x,z] of [[0,0],[-21200,400],[39200,3400]]){const [u,v]=offTable(...onTable(x,z));assert.ok(Math.abs(u-x)<1&&Math.abs(v-z)<1)}
})
test('a plank is two crowns, a boat is twelve more, and four a day is plenty',()=>{
 const {w,act}=make('oak'),had=w.stock.gold;(w.province.halls??={}).oak={n:shop.planks-1,boats:0}
 const m=act({op:'plank'});assert.ok(m.last);assert.equal(m.n,0);assert.equal(w.stock.gold,had+shop.pay+shop.launch);assert.equal(w.province.halls.oak.boats,1)
 for(let i=1;i<shop.daily;i++)assert.equal(act({op:'plank'}).op,'plank');assert.equal(act({op:'plank'}).op,'enough');w.time+=DAY;assert.equal(act({op:'plank'}).op,'plank')
})
test('a crown for every place, and only once',()=>{
 const {p,w,act}=make('west'),had=w.stock.gold;p.places=['a','b','c'];p.sights=['d'];p.odd=[];p.echoes=[]
 assert.deepEqual([act({op:'report'}).n,w.stock.gold],[4,had+4]);assert.equal(act({op:'report'}).n,0)
 p.places=Array.from({length:99},(_,i)=>'p'+i);act({op:'report'});assert.equal(w.stock.gold,had+4+surveyor.most);assert.equal(act({op:'report'}).n,0)
})
test('the beam will not be talked into anything',()=>{
 const {p,w,act}=make('salt'),had=w.stock.gold,right=n=>{for(let k=0;k<81;k++){const a=weights.map((_,i)=>Math.floor(k/3**i)%3-1);if(!tilt(n,a))return a}}
 const now=()=>loads[((p.halls?.salt?.w||0)+'salt'.charCodeAt(1))%loads.length].n
 for(const at of [undefined,[1,1,1],[0,0,0,0],[2,2,2,2],'1111'])assert.equal(act({op:'weigh',at}),undefined)
 for(let i=0;i<weighing.daily+2;i++){const n=now(),m=act({op:'weigh',at:right(n)});assert.equal(m.n,n);assert.equal(m.gold,i<weighing.daily?weighing.pay:0)}
 assert.equal(w.stock.gold,had+weighing.daily*weighing.pay)
})
test('glass is worth what it is worth, and there is an end to the shelf',()=>{
 const {p,w,act}=make('lamp');assert.equal(blown(.1),'small');assert.equal(blown(.16),'good');assert.equal(blown(.178),'large');assert.equal(blown(.2),'burst')
 for(const r of [.05,.18,NaN,'x',undefined])assert.equal(act({op:'float',r}),undefined)
 assert.ok(act({op:'float',r:.16}).good);assert.equal(act({op:'float',r:.16}),undefined,'glass takes its time')
 for(let i=0;i<30;i++){w.time+=6;assert.equal(act({op:'float',r:.13}).good,false)}assert.equal(p.halls.floats.length,blowing.most)
})
test('two lies and a truth, ten times',()=>{
 const {w,act}=make('tarn'),had=w.stock.gold;let paid=0
 for(const [i,r] of riddles.entries()){assert.equal(r.tell.length,3);if(!i)assert.equal(act({op:'riddle',k:r.id,i:(r.yes+1)%3}).yes,false);const m=act({op:'riddle',k:r.id,i:r.yes});assert.ok(m.yes);paid+=m.gold;assert.equal(m.gold,i?i===9?28:3:1);assert.equal(act({op:'riddle',k:r.id,i:r.yes}),undefined)}
 assert.equal(w.stock.gold,had+paid);assert.equal(act({op:'riddle',k:'__proto__',i:0}),undefined)
})
test('nothing happens to somebody who is not there',()=>{
 const {p,w,act}=make('oak');p.travel.x+=300;for(const op of ['hello','plank','weigh','float','riddle','report','print'])assert.equal(act({op}),undefined);assert.equal(p.halls,undefined);assert.equal(w.province.halls,undefined)
})
test('there is always something in the paper',()=>{
 const {p,w}=make('cairn'),busy={...p,justice:{level:2,fine:12},places:['a'],hauled:['a','b'],returned:['x'],echoes:Array(20).fill('e'),beat:['a','b'],odd:['a','b','c'],marbles:['m'],quests:{done:{beacon:1,larch:1}},halls:{cairn:{n:3},floats:[1,2,3]}}
 const rich={...w,stock:{...w.stock,gold:900},province:{...w.province,holds:[{name:'<b>Fort</b>'}],halls:{oak:{n:2,boats:2,last:'Tuesday'}}}}
 for(const id of Object.keys(papers))for(const [who,world] of [[p,w],[busy,rich],[{name:'x'},{time:0}]])for(let day=0;day<12;day++){
  const g=gazette(id,who,{...world,time:day*DAY},{friend:day%2?'Ann & Co':'',tales:{larch:'The Doctor'}}),all=JSON.stringify(g)
  assert.doesNotMatch(all,/undefined|NaN|\[object|null/,id+day);assert.notEqual(g.first.key,g.second.key);assert.doesNotMatch(all,/<b><b>/)
  for(const s of [g.first,g.second]){assert.ok(s.head&&s.sub&&s.body);assert.ok(existsSync('public/art/cards/'+s.pic+'.webp'),s.pic)}
 }
})
