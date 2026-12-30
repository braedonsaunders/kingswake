// The days of a town somebody founded: what it eats and burns, what it asks for,
// what it argues about, how it is made finer, and a night slept through.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickHolds} from '../server/holds.js'
import {hurry} from '../server/townLife.js'
import {outpostError} from '../shared/lakeside.js'
import {distance,plans,underMallet} from '../shared/rules.js'
import {DAY,hours,partOf,span,newcomer,wants} from '../shared/holds.js'
import {roomFor,storesOf,feelings,goalOf,matters,matterById,fill,asks,gifts,burning,fuelOf,edgeOf,hone,helloOf,keepOf,dietOf,eats} from '../shared/townLife.js'
import {betterment,canImprove,gapOf,roleOf,stageFor,stagingSpot,onStaging,tentOf,logsOf,logRing} from '../shared/works.js'
import {floorAt,doorway} from '../shared/foundation.js'
import {nearbyGround} from '../shared/lakeside.js'
const X=-18350,Z=2231,{sin,cos,PI,round,hypot,floor}=Math
function town(saved){
 const heard=[],world=new World(saved,m=>heard.push(m)),p=world.add('k','Tester'),v=world.w.province
 p.ship.active=false;p.travel={x:X,z:Z+3,y:world.atlas.height(X,Z+3),yaw:0,pitch:0,steps:0}
 const place=kind=>{for(let r=6;r<60;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){
  const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(outpostError(v,world.atlas,b))continue
  Object.assign(p.travel,{x:b.x+7,z:b.z});const n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x:b.x,z:b.z,r:k});Object.assign(p.travel,{x:X,z:Z+3});if(v.builds.length>n)return v.builds.at(-1)
 }}
 const finish=b=>{b.done=true;b.count=b.total;b.paid={...b.cost};return b}
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);if(until?.())return true}return !until}
 // Straight to an hour of the day, and then long enough for the town to notice.
 const at=(hour,s=6)=>{const t=world.w.time,to=t-span(t)+hour;world.w.time=to<=t?to+DAY:to;run(s)}
 return {world,w:world.w,heard,p,v,place,finish,run,at,act:a=>world.action(p,{type:'hold',hold:v.holds[0].id,...a}),of:op=>heard.filter(m=>m.type==='hold'&&m.op===op),said:()=>heard.filter(m=>m.type==='message').at(-1)?.text}
}
const s=town();s.p.goods.wood=2
Object.assign(s.p.travel,{x:X+7,z:Z});s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0})
const h=s.v.holds[0],d=s.v.hearths[h.id];Object.assign(d.stock,{wood:90,stone:80,food:60,ore:30,gold:80});h.grade=3
for(const kind of ['cabin','cabin','cabin','kitchen','market','fishery','woodyard'])s.finish(s.place(kind))
while(d.folk.length<6)d.folk.push(Object.assign(newcomer(900+d.folk.length,d.folk),{m:70,c:s.w.time,x:h.x+d.folk.length-3,z:h.z+4,at:s.w.time,h:s.v.builds.filter(b=>b.kind==='cabin')[d.folk.length>>1].id}))
s.at(300)

test('there is a street between any two buildings that have a door',()=>{
 const doors=s.v.builds.filter(b=>['cabin','kitchen','market'].includes(b.kind));assert.equal(doors.length,5)
 for(const a of doors)for(const b of doors)if(a!==b){const [aw,ad]=a.r%2?[plans[a.kind].d,plans[a.kind].w]:[plans[a.kind].w,plans[a.kind].d],[bw,bd]=b.r%2?[plans[b.kind].d,plans[b.kind].w]:[plans[b.kind].w,plans[b.kind].d]
  const gap=Math.max(Math.abs(a.x-b.x)-(aw+bw)/2,Math.abs(a.z-b.z)-(ad+bd)/2);assert.ok(gap>=gapOf(a,b)-.01,`${a.kind} and ${b.kind} stand ${gap} m apart`)}
 const c=doors[0];assert.match(outpostError(s.v,s.world.atlas,{kind:'cabin',x:c.x+(c.r%2?4:5),z:c.z,r:c.r})||'',/\w/)
})
test('a store holds what it holds, and fires burn what they burn',()=>{
 assert.equal(roomFor('wood',0),100);assert.ok(roomFor('wood',2)>1000);assert.equal(roomFor('gold',0),Infinity);assert.equal(storesOf(s.v),0)
 const fuel=fuelOf(s.v.builds.filter(b=>b.done),d.folk),day=burning(fuel,DAY*3+300),night=burning(fuel,DAY*3+1900);assert.ok(night>day,'warmth is for the night')
 s.at(1700);s.v.hearths[h.id].stock.wood=0;s.run(400,()=>{s.v.hearths[h.id].stock.wood=0;return d.cold});assert.equal(d.cold,1);const cold=feelings(d.folk[0],{cold:1,variety:1,comfort:0,cheer:0,grade:0},s.w.time);assert.ok(cold.some(o=>o.n<0&&/cold/i.test(o.text)))
 s.v.hearths[h.id].stock.wood=90;s.at(200,12);assert.equal(d.cold,0,'still cold with wood in the store and the sun up')
})
test('every feeling is something to act on, and it adds up',()=>{
 const q={h:1,g:0,ups:[{n:9,why:'The feast',till:1e9},{n:50,why:'Long ago',till:1}]},list=feelings(q,{variety:3,comfort:12,cheer:2,grade:1},100)
 assert.ok(list.some(o=>o.text==='The feast'));assert.ok(!list.some(o=>o.text==='Long ago'));assert.ok(goalOf(list)>60);assert.ok(goalOf(feelings({},{hungry:1,cold:1,variety:0,comfort:0,cheer:-5,grade:3},100))<25)
})
test('the morning brings something asked for, and doing it is worth it',()=>{
 s.at(hours.rise,10);assert.ok(d.asks.length>0,'nobody asked for anything');assert.equal(s.of('dawn').length>0,true)
 for(const o of d.asks){assert.ok(o.text.length>10&&!/[{}]|undefined/.test(o.text+o.hint),o.text+' / '+o.hint);assert.ok(asks[o.k])}
 d.asks=[{id:77,q:d.folk[0].id,day:d.day,gold:4,text:'Iron',hint:'',k:'iron',n:5}];d.favours=0;const {gold,ore}=s.v.hearths[h.id].stock,mood=()=>JSON.stringify(d.folk[0].ups||[]),was=mood()
 s.v.hearths[h.id].stock.ore=2;s.act({op:'give',ask:77});assert.equal(d.asks.length,1);s.v.hearths[h.id].stock.ore=ore;s.act({op:'give',ask:77})
 assert.equal(d.asks.length,0);assert.equal(s.v.hearths[h.id].stock.ore,ore-5);assert.equal(s.v.hearths[h.id].stock.gold,gold+4);assert.equal(d.favours,1);assert.ok(d.folk[0].ups.length);assert.notEqual(mood(),was)
})
test('a fish, a place, a felled tree: what you do out there counts at home',()=>{
 d.asks=[{id:81,q:d.folk[1].id,day:d.day,gold:6,text:'',hint:'',k:'fell',a:'nowhere'},{id:82,q:d.folk[2].id,day:d.day,gold:8,text:'',hint:'',k:'visit',a:'somewhere',x:'Somewhere'}]
 d.favours=1;d.gifts=[];s.v.felled.nowhere=1;s.p.places.push('somewhere');s.run(6);assert.equal(d.asks.length,0);assert.equal(d.favours,3)
 d.asks=[{id:83,q:d.folk[1].id,day:d.day,gold:4,text:'',hint:'',k:'stone',n:1}];s.act({op:'give',ask:83});assert.deepEqual(d.gifts,['chair']);assert.equal(s.of('gift').at(-1).gift,'chair');assert.equal(gifts[0].n,4)
})
test('every argument reads well whoever is in it, and every answer does something',()=>{
 const words={A:'Ansel',B:'Berit',x:'Corvenne'}
 for(const m of matters){assert.ok(m.answers.length>1);for(const o of m.answers){
  for(const t of [m.text,o.text,o.say,...(o.later||[]).map(l=>l.text),...(o.either||[]).map(l=>l.say)])assert.ok(!/[{}]|undefined/.test(fill(t||'',words)),m.id+': '+t)
  assert.ok(o.a||o.b||o.all||o.stock||o.later||o.either||o.paint||o.leaves,m.id+': “'+o.text+'” changes nothing')
 }}
 const [A,B]=d.folk;d.later=null;d.matter={id:'goose',a:A.id,b:B.id,x:'Corvenne',at:s.w.time};s.act({op:'settle',n:2});assert.equal(d.matter,null);assert.equal(s.of('settled').at(-1).title,'The goose');assert.ok(A.ups.some(u=>u.n===8)&&B.ups.some(u=>u.n===8))
 d.matter={id:'goose',a:A.id,b:B.id,x:'',at:s.w.time};s.v.hearths[h.id].stock.wood=1;s.act({op:'settle',n:2});assert.ok(d.matter,'built a goose house out of nothing');s.v.hearths[h.id].stock.wood=90
 s.act({op:'settle',n:0});assert.ok(d.later);s.at(1200);s.at(hours.rise,8);assert.ok(!d.later);assert.ok(d.log.some(l=>/fox/.test(l[1])))
 d.matter={id:'paint',a:A.id,b:B.id,x:'',at:s.w.time};s.act({op:'settle',n:1});assert.equal(h.paint,matterById.get('paint').answers[1].paint)
})
test('hands go where they are wanted with one press, and come back with another',()=>{
 const yard=s.v.builds.find(b=>b.kind==='woodyard'),n=()=>d.folk.filter(q=>q.j===yard.id).length;for(const q of d.folk)q.j=0
 s.act({op:'staff',to:yard.id,n:1});assert.equal(n(),1);for(let i=0;i<5;i++)s.act({op:'staff',to:yard.id,n:1});assert.equal(n(),roleOf(yard).jobs);s.act({op:'staff',to:yard.id,n:-1});assert.equal(n(),roleOf(yard).jobs-1)
 s.act({op:'staff',to:-5,n:1});s.act({op:'staff',to:h.id,n:1})
})
test('edges go blunt, and a grindstone brings them back',()=>{
 d.edge=20;const {ore,wood}=s.v.hearths[h.id].stock;assert.equal(edgeOf(20)[1],'Dull');s.act({op:'hone'});assert.equal(d.edge,20+hone.gain);assert.equal(s.v.hearths[h.id].stock.ore,ore-hone.ore);assert.equal(s.v.hearths[h.id].stock.wood,wood-hone.wood);d.edge=100;s.act({op:'hone'});assert.equal(s.v.hearths[h.id].stock.ore,ore-hone.ore)
})
test('a cabin is done up by the people who live in it, one stroke at a time',()=>{
 const b=s.v.builds.find(b=>b.kind==='cabin'),o=betterment(b);assert.ok(o&&canImprove('cabin')&&!canImprove('arch'));h.grade=0;if(o.grade){s.act({op:'improve',b:b.id});assert.ok(!b.up)}
 h.grade=3;Object.assign(s.v.hearths[h.id].stock,{wood:90,stone:80,food:60,ore:30,gold:80});const wood=s.v.hearths[h.id].stock.wood;s.act({op:'improve',b:b.id});assert.ok(b.up);assert.equal(s.v.hearths[h.id].stock.wood,wood-(o.cost.wood||0));s.act({op:'improve',b:b.id});assert.equal(s.v.hearths[h.id].stock.wood,wood-(o.cost.wood||0),'paid twice')
 s.at(60);assert.ok(s.run(500,()=>b.level===1),'nobody did it: '+JSON.stringify(b.up));assert.ok(!b.up);assert.equal(s.of('bettered').at(-1).b,b.id)
})
test('fishers lay a stage out to deep water and stand on it, dry',()=>{
 const b=s.v.builds.find(b=>b.kind==='fishery'),t=s.world.atlas,plain=stageFor(b,t);assert.ok(plain,'no way out to the water');const [x,z,a,L,y]=plain
 assert.ok(t.height(x,z)>.1);assert.ok(t.height(x+(L+.5)*sin(a),z+(L+.5)*cos(a))<-.6);assert.ok(y-t.height(x,z)<.5)
 for(const k of [0,1]){const q=stagingSpot(plain,k);assert.ok(onStaging(plain,q.x,q.z));assert.equal(floorAt({...b,stage:plain},q.x,q.z,1),y)}
 for(const q of d.folk)q.j=0;for(let i=0;i<2;i++)s.act({op:'staff',to:b.id,n:1});s.at(60);assert.ok(s.run(400,()=>b.stage),'no stage was built')
 const out=()=>d.folk.find(q=>q.a==='angle');for(let i=0;i<6&&!s.run(200,out);i++)s.at(60);assert.ok(out(),'nobody fishes');const q=out();assert.ok(onStaging(b.stage,q.x,q.z,.2),'fishing from '+[q.x,q.z]);assert.equal(nearbyGround(t,{x:q.x,y:b.stage[4],z:q.z},q.x,q.z,s.v),b.stage[4])
})
test('a feast is one a day, and everybody is the better for it',()=>{
 Object.assign(s.v.hearths[h.id].stock,{food:60,gold:80});d.feastDay=0;s.act({op:'feast'});assert.equal(s.v.hearths[h.id].stock.food,48);assert.ok(d.feast>s.w.time);assert.ok(d.folk.every(q=>q.ups.some(u=>u.why==='The feast')));s.act({op:'feast'});assert.equal(s.v.hearths[h.id].stock.food,48)
})
test('two people marry, share a door, and nobody loses their bed',()=>{
 const [A,,B]=d.folk;delete A.wed;delete B.wed;const all=[...d.folk],beds=all.map(q=>q.h).sort().join();d.court={a:A.id,b:B.id,at:s.w.time-DAY};s.v.hearths[h.id].stock.food=60;s.at(hours.rest,8)
 assert.equal(A.wed,B.id);assert.equal(B.wed,A.id);assert.equal(A.h,B.h);assert.equal(all.map(q=>q.h).sort().join(),beds);assert.equal(s.of('wed').length,1)
})
test('who is unhappy for long enough leaves, and never the last two',()=>{
 // A boat already on its way can bring another settler before breakfast.
 const q=d.folk[4],others=d.folk.filter(o=>o!==q);q.m=5;q.c=s.w.time-DAY*3;q.g=0;q.ups=[{n:-90,why:'The soup',till:1e9}];s.at(hours.rise,8);assert.ok(others.every(o=>d.folk.includes(o)));assert.ok(!d.folk.includes(q));assert.match(s.of('left').findLast(m=>m.q===q.id).text,/morning boat/)
})
test('a night can be slept through, and it is morning with everybody rested',()=>{
 const {world,p}=s;Object.assign(p.travel,{x:h.x+1,z:h.z+2,swim:0});s.at(600);s.act({op:'rest'});assert.ok(!world.rest,'slept in the middle of the day')
 s.at(1700);p.hp=50;s.act({op:'rest'});assert.ok(world.rest);let beats=0;while(world.rest&&beats<900){const n=hurry(world);assert.ok(n>=1&&n<=60);for(let i=0;i<n;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world)}beats++}
 assert.ok(beats<400,'the night took '+beats/10+' s');assert.notEqual(partOf(world.w.time),'night');assert.ok(p.hp>50);assert.ok(!p.resting)
 s.at(1700);s.act({op:'rest'});assert.ok(world.rest);s.act({op:'up'});assert.ok(!world.rest);assert.equal(hurry(world),1)
})
test('nonsense from outside changes nothing',()=>{
 const was=JSON.stringify([s.v.hearths[h.id].stock,d.asks,d.keep]);for(const a of [{op:'keep',k:'gold',n:5},{op:'keep',k:'__proto__',n:5},{op:'keep',k:'wood',n:NaN},{op:'give',ask:'x'},{op:'settle',n:-1},{op:'settle',n:99},{op:'improve',b:'x'},{op:'invite',t:'constructor'},{op:'staff'}])s.act(a)
 assert.equal(JSON.stringify([s.v.hearths[h.id].stock,d.asks,d.keep]),was);s.act({op:'keep',k:'wood',n:55.4});assert.equal(keepOf(d,'wood'),55)
})
test('it is all still there tomorrow',()=>{
 const again=town(JSON.parse(JSON.stringify(s.world.save?.()||{w:s.w,people:s.world.people}))),e=again.v.hearths[h.id],b=again.v.builds.find(b=>b.level)
 assert.equal(e.folk.length,d.folk.length);assert.deepEqual(e.gifts,d.gifts);assert.equal(e.favours,d.favours);assert.equal(b.level,1);assert.ok(again.v.builds.find(b=>b.kind==='fishery').stage);assert.ok(e.log.length>5);again.run(30);assert.equal(e.folk.length,d.folk.length)
 for(const q of e.folk)assert.ok(helloOf(q).includes(q.n.split(' ')[0]))
})
test('what comes in and what is eaten is counted, and the book says what they need',()=>{
 const t=town();t.p.goods.wood=2;Object.assign(t.p.travel,{x:X+7,z:Z});t.world.action(t.p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0});Object.assign(t.v.hearths[t.v.holds[0].id].stock,{wood:90,stone:80,food:60,ore:30,gold:80});const h=t.v.holds[0],e=t.v.hearths[h.id];t.v.builds.forEach(t.finish);h.grade=1;for(let i=0;i<3;i++)t.finish(t.place('cabin'))
 t.at(60);assert.ok(t.run(400,()=>{e.next=0;if(e.boat)e.boat.stay=0;return e.folk.length>=4}));e.next=1e9;e.callAt=e.raidAt=1e9
 // A whole day: what the book promises is what is eaten, near enough.
 t.at(hours.rise,20);t.v.hearths[t.v.holds[0].id].stock.food=400;for(const q of e.folk)q.j=0;const n=e.folk.length,need=dietOf(n,h.grade);delete e.fare;const from=t.v.hearths[t.v.holds[0].id].stock.food;t.run(DAY-60);const f=e.fare;assert.ok(f.out>0);assert.ok(Math.abs(f.out-need)<=Math.max(2,need*.2),'ate '+f.out+', the book said '+need);assert.equal(t.v.hearths[t.v.holds[0].id].stock.food,from+floor(f.in)-f.out)
 t.run(90);assert.deepEqual(e.fare.was,[floor(f.in),f.out]);assert.ok(t.of('state').at(-1).state.fare)
 assert.ok(eats(hours.bed+60)<eats(700))
})
test('nobody asks for what the town cannot build yet',()=>{
 const built=(grade,k)=>(roleOf({kind:wants[k].needs})?.grade||0)<=grade
 for(const [k,o] of Object.entries(wants))if(o.needs)assert.ok(roleOf({kind:o.needs}),k+' needs '+o.needs+', which nobody makes')
 for(const grade of [0,1,2,3]){const some=Object.keys(wants).filter(k=>built(grade,k));assert.ok(some.length>=4,'grade '+grade+' leaves '+some)}
 for(let i=1;i<300;i++){const q=newcomer(i,[],k=>built(0,k));assert.ok(built(0,q.w),q.w)}
})
test('sleep is to be had on the step, and the logs and the tent keep out of each other’s way',()=>{
 const t=town();t.p.goods.wood=2;Object.assign(t.p.travel,{x:X+7,z:Z})
 for(let r=0;r<4;r++){const b={x:X,z:Z,r,kind:'camp'},o=tentOf(b);assert.equal(logsOf(b).length,5);for(const a of logsOf(b))assert.ok(hypot(X+logRing*sin(a)-o.x,Z+logRing*cos(a)-o.z)>1.2,'a log at '+a+' lies in the tent')}
 t.world.action(t.p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0});Object.assign(t.v.hearths[t.v.holds[0].id].stock,{wood:90,stone:80,food:60,ore:30,gold:80});t.v.builds.forEach(t.finish);const b=t.finish(t.place('cabin')),d=doorway(b,.5);t.at(1700);Object.assign(t.p.travel,{x:d.x,z:d.z,swim:0});t.act({op:'rest'});assert.ok(t.world.rest||t.p.resting,'turned away from their own door: '+t.said())
})
test('people sit on the logs, whichever way the camp was turned',()=>{
 const t=town();t.p.goods.wood=2;Object.assign(t.p.travel,{x:X+7,z:Z});t.world.action(t.p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:1});Object.assign(t.v.hearths[t.v.holds[0].id].stock,{wood:90,stone:80,food:60,ore:30,gold:80});const h=t.v.holds[0],e=t.v.hearths[h.id],b=t.v.builds.find(b=>b.id===h.id);t.v.builds.forEach(t.finish);assert.equal(b.r,1);t.finish(t.place('cabin'));e.raidAt=e.callAt=1e9
 t.at(60);assert.ok(t.run(300,()=>{e.next=0;return e.folk.length>=2}));t.at(hours.rest+30);const sat=()=>e.folk.find(q=>q.a==='sit'&&hypot(q.x-X,q.z-Z)<3.2);/* what one does with an evening is up to them, so more than one is watched */for(let d=0;d<8&&!sat();d++){t.at(hours.rest+30);t.run(180,sat)}assert.ok(sat(),'nobody sat down');const q=sat()
 assert.ok(logsOf(b).some(a=>hypot(X+logRing*sin(a)-q.x,Z+logRing*cos(a)-q.z)<.75),'sitting on nothing at '+[q.x-X,q.z-Z])
})
test('a mallet does not reach through the wall of a finished house',()=>{
 const at=(kind,x,z,done)=>({id:x*100+z,kind,x,z,r:0,done}),house=at('cabin',0,0,true),plan=at('cabin',0,-6,false),far=at('store',9,0,false),l=[house,plan,far]
 assert.equal(underMallet(l,{x:0,z:0}),undefined,'from indoors');assert.equal(underMallet(l,{x:0,z:2.4}),undefined,'round the corner of a house')
 assert.equal(underMallet(l,{x:3.4,z:-3.4}),plan);assert.equal(underMallet(l,{x:0,z:-2.6}),plan);assert.equal(underMallet(l,{x:5,z:0}),far)
 assert.equal(underMallet([{...house,up:{}}],{x:0,z:3},b=>b.up)?.kind,'cabin','a house is done up from outside it');assert.equal(underMallet([{...house,up:{}}],{x:0,z:0},b=>b.up)?.kind,'cabin','and from inside it')
 // One that is only planned, or a shed on posts, is not in anybody's way.
 assert.equal(underMallet([{...house,done:false,id:7,x:0,z:-6.1},at('store',0,0,true)],{x:0,z:0})?.id,7)
})

test('the last hammer blow credits the helper and the plan in the log and at dawn, once across a restart',()=>{
 const t=town(),{world,v,p}=t;p.goods.wood=8
 Object.assign(p.travel,{x:X+7,z:Z})
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0})
 const h=v.holds[0],d=v.hearths[h.id],b=t.place('cabin')
 const friend=world.add('j','Juniper');friend.travel={...p.travel};h.with=['Juniper']
 Object.assign(d.stock,{wood:50,stone:50})
 while(b.count<b.total-1)assert.ok(world.work(b,p))
 assert.ok(!d.log.some(l=>l[2]==='built'))
 assert.ok(world.work(b,friend));assert.equal(world.work(b,friend),false)
 const lines=d.log.filter(l=>l[2]==='built')
 assert.equal(lines.length,1);assert.match(lines[0][1],/Juniper.*cabin.*Tester/i)
 assert.equal(t.of('log').at(-1).line,lines[0])
 const s=town(JSON.parse(JSON.stringify(world.save())))
 s.run(350);s.at(hours.bed+30);s.at(hours.rise,10);s.at(hours.bed+30);s.at(hours.rise,10)
 assert.equal(s.of('dawn').flatMap(m=>m.news).filter(n=>n===lines[0][1]).length,1)
})
test('the first boat provisions an empty camp for two full days without fishing',()=>{
 const t=town(),{world,v,p}=t;p.goods.wood=4
 Object.assign(p.travel,{x:X+7,z:Z});world.action(p,{type:'expedition',op:'plan',kind:'camp',x:X,z:Z,r:0})
 const h=v.holds[0],d=v.hearths[h.id]
 assert.equal(d.stock.food,0)
 assert.ok(t.run(420,()=>d.folk.length===2));assert.equal(d.stock.food,12)
 assert.equal(d.fare.in,12);assert.ok(!d.provisions)
 assert.ok(dietOf(2,0)<5)
 d.next=d.callAt=d.raidAt=1e9
 let hungry=false
 t.run(DAY*2,()=>{if(d.hungry)hungry=true;return false})
 assert.equal(hungry,false);assert.ok(d.stock.food>0)
 assert.equal(d.folk.length,2)
})

test('the night waits for both players, even at different fires, and stops on waking or joining',()=>{
 const {world,p,v}=town(),q=world.add('visitor','Visitor')
 const fire=(p,x,z)=>{
  p.travel={x:x+1,z:z+2,y:world.atlas.height(x+1,z+2),yaw:0,pitch:0,steps:0}
  const id=++world.w.serial
  v.holds.push({id,x,z,owner:p.id,with:[],grade:0})
  return op=>world.action(p,{type:'hold',hold:id,op})
 }
 v.holds??=[]
 const first=fire(p,X,Z),second=fire(q,X+2000,Z)
 world.w.time=1700
 first('rest');assert.ok(p.resting);assert.equal(hurry(world),1)
 world.w.time+=3
 second('rest');assert.notEqual(q.resting,p.resting);assert.ok(hurry(world)>1)
 second('up');assert.equal(hurry(world),1);assert.ok(!p.resting&&!q.resting)
 second('rest');first('rest');assert.ok(hurry(world)>1)
 world.add('third','Third')
 assert.equal(hurry(world),1);assert.ok(!world.rest)
})

test('each town remembers its own wedding captions through New Year and a reload',async()=>{
 const {occasion}=await import('../server/weddings.js')
 const w={time:140*DAY,yearStart:0},a={g:true,w:'neighbour'},b={g:false,w:'bell'}
 let d={}
 const first=occasion(w,d,'wed',a,b)
 assert.match(first,/borrowed pan/)
 assert.equal(occasion(w,{},'wed',a,b),first)
 d=JSON.parse(JSON.stringify(d));w.time=146*DAY
 const lines=new Set([first]),court=new Set()
 for(let i=0;i<17;i++){
  lines.add(occasion(w,d,'wed',a,b))
  court.add(occasion(w,d,'court',a,b))
 }
 assert.equal(lines.size,18);assert.equal(court.size,17)
 assert.equal(occasion(w,d,'wed',a,b),'')
 w.time=168*DAY
 assert.equal(occasion(w,d,'wed',a,b),first)
})

test('the ferry book belongs to the town, but somebody has to go and read it',async()=>{
 const {destination}=await import('../shared/reeds.js')
 const {eveningReeds}=await import('../server/reeds.js')
 const copy=()=>town(JSON.parse(JSON.stringify(s.world.save())))
 for(const n of [2,0,1]){
  const t=copy(),d=t.v.hearths[h.id],[A,B]=d.folk
  d.matter={id:'wreck',a:A.id,b:B.id,at:t.w.time};d.later=null;d.stock.wood=4
  t.act({op:'settle',n})
  if(n===2){assert.ok(!d.reeds);continue}
  const r=d.reeds,read=(step,end)=>t.act({op:'reeds',step,end})
  assert.equal(d.later,null)
  assert.equal(r.step,0)
  assert.ok(t.world.atlas.height(r.boat.x,r.boat.z)<0)
  const guest=t.world.add('other','Visitor')
  guest.travel={...r.boat}
  t.world.action(guest,{type:'hold',hold:h.id,op:'reeds',step:0})
  assert.equal(r.step,0)
  for(let i=0;i<5;i++){
   const {x,z}=destination(r)
   Object.assign(t.p.travel,{x,z})
   if(i===1){t.p.travel.swim=true;read(i);assert.equal(r.step,i);t.p.travel.swim=false}
   read(i);read(i);read(i+1)
   assert.equal(r.step,i+1)
  }
  assert.match(r.text,/Claire Roy/)
  const fresh=town(JSON.parse(JSON.stringify(t.world.save()))),back=fresh.v.hearths[h.id]
  assert.equal(back.reeds.step,5)
  for(const end of [-1,'1',undefined])fresh.act({op:'reeds',step:5,end})
  assert.equal(back.reeds.end,undefined)
  fresh.act({op:'reeds',step:5,end:n})
  fresh.act({op:'reeds',step:5,end:1-n})
  assert.equal(back.reeds.end,n)
  assert.equal(fresh.of('reeds').length,1)
  assert.equal(destination(back.reeds),undefined)
  assert.ok(back.folk.every(q=>q.ups.some(k=>k.why==='The fare')))
  const visits=Array.from({length:3},()=>eveningReeds(back))
  assert.equal(new Set(visits).size,3)
  assert.equal(eveningReeds(back),undefined)
 }
})

test('a search after dark cannot lock people inside their own cabin',async()=>{
 const {footpaths}=await import('../server/footpaths.js')
 const t=town(JSON.parse(JSON.stringify(s.world.save())))
 const b=t.v.builds.find(o=>o.kind==='cabin'),door=doorway(b,.8),inside=doorway(b,-.85)
 b.entry={open:false}
 const f=footpaths(t.world.atlas,t.v,{x:X,z:Z})
 assert.ok(f.way(inside,door))
 assert.ok(f.way(door,inside))
 assert.equal(b.entry.open,false)
})

test('the school horse costs two crowns after an empty saddle comes back',async()=>{
 const {connection,crossings,travelNote,freight}=await import('../shared/reeds.js')
 const t=town(JSON.parse(JSON.stringify(s.world.save()))),d=t.v.hearths[h.id],[A,B]=d.folk
 d.matter={id:'wreck',a:A.id,b:B.id,at:t.w.time}
 t.act({op:'settle',n:1})
 const r=d.reeds
 r.step=2
 const gate=connection(r,t.world.atlas)
 assert.match(travelNote(r,t.world.atlas,t.w),/Thornweir/)
 const west={...r,quay:{name:t.world.atlas.ports.find(o=>o.id==='west').name+' pier'}}
 const route=p=>travelNote(west,t.world.atlas,t.w,p)
 assert.match(route({district:'west'}),/Board.*min.*km/)
 const home=travelNote({...west,step:4,bill:true},t.world.atlas,t.w,{district:'thorn'})
 assert.match(home,/West Reach.*Board/)
 assert.doesNotMatch(home,/Hire|Thornweir gate/)
 assert.match(route({travel:{deck:{id:'augusta'}}}),/aboard|ashore/)
 assert.doesNotMatch(route({district:'thorn'}),/aboard|Take /)
 assert.deepEqual(crossings('west','thorn').map(o=>o.via),['oak'])
 assert.equal(crossings('bell','thorn').at(-1).to,'thorn')
 t.p.gold=9;t.act({op:'hire-pony'});assert.ok(!r.pony)
 Object.assign(t.p.travel,gate)
 t.p.gold=8;t.act({op:'hire-pony'});assert.ok(!r.pony)
 t.p.gold=9;t.act({op:'hire-pony'});assert.ok(r.pony)
 assert.equal(t.p.travel.ride,r.pony);assert.equal(t.p.gold,0)
 const first=r.pony
 t.p.travel={...gate}
 t.act({op:'return-pony'});t.act({op:'return-pony'})
 assert.equal(t.p.gold,7);assert.ok(!t.v.vehicles[first]&&!r.pony)
 t.p.gold+=2;t.act({op:'hire-pony'})
 const v=t.v.vehicles[r.pony]
 const {driver}=await import('./driver.mjs'),rider=driver(t.world,t.p)
 rider.go({go:1,fast:true},22)
 assert.ok(rider.s.u>0&&rider.s.u<2.6)
 r.step=4
 t.act({op:'reeds',step:4,freight:true});assert.ok(!r.bill)
 t.p.travel={...freight(r,t.world.atlas),y:1}
 t.act({op:'reeds',step:4,freight:true})
 assert.match(r.text,/small dog/);assert.equal(r.step,4);assert.ok(!freight(r,t.world.atlas))
 t.p.travel={...r.hives,y:10}
 t.act({op:'return-pony'});assert.equal(t.p.gold,0)
 Object.assign(v,r.hives)
 t.v.trunks={[v.id]:{goods:{wood:2}}}
 t.act({op:'return-pony'});assert.equal(t.p.gold,0)
 delete t.v.trunks[v.id]
 t.act({op:'return-pony'});t.act({op:'return-pony'})
 assert.equal(t.p.gold,7);assert.ok(!t.v.vehicles[v.id])
})

test('a skiff is offered at one fire and a lapsed question gets a night off',async()=>{
 const {claimed}=await import('../server/reeds.js')
 const t=town(JSON.parse(JSON.stringify(s.world.save()))),e=t.v.hearths[h.id],home=t.v.holds[0]
 delete e.reeds
 e.matter={id:'wreck',at:t.w.time-2*DAY}
 assert.ok(claimed(t.world,{owner:home.owner},true))
 assert.ok(!claimed(t.world,home))
 e.bear={n:2};e.later=null;e.court=null
 t.at(300);t.at(hours.rest+1)
 assert.equal(e.matter,null)
 assert.ok(!claimed(t.world,home,true))
})

test('three wishes for a bell earn three shares of the reward with one thank you',()=>{
 const t=town(JSON.parse(JSON.stringify(s.world.save()))),e=t.v.hearths[h.id]
 const people=e.folk.slice(0,3)
 for(const f of e.folk)f.g=1
 for(const f of people)Object.assign(f,{g:0,c:t.w.time-90,w:'bell'})
 t.finish(t.place('arch'))
 const before=e.stock.gold
 assert.ok(t.run(15,()=>t.of('wish').length))
 const [m]=t.of('wish')
 assert.equal(m.n,3)
 assert.equal(e.stock.gold,before+15)
 assert.equal(t.of('wish').length,1)
 for(const f of people)assert.ok(f.g&&m.name.includes(f.n))
})
