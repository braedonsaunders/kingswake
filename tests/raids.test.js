// Grubb & Company call by daylight: what he says, what the town does about it,
// what they get away with, and how to be rid of him.
import test from 'node:test'
import assert from 'node:assert/strict'
import {outpostError} from '../shared/lakeside.js'
import {DAY,span,whereIs,lengthOf} from '../shared/holds.js'
import {stageFor} from '../shared/works.js'
import {pages,handsOf,strength,needed,beaten} from '../shared/raids.js'
import {footpaths} from '../server/footpaths.js'
import {seeded,structureCollision} from '../shared/rules.js'

// The town and raiders capture Math.random when their modules load. Let
// the yard reset that same stream before building each stage.
const random=Math.random
let roll=random
Math.random=()=>roll()
test.after(()=>{Math.random=random})
const {tickNavy}=await import('../server/navy.js')
const {World}=await import('./sailors.js')
const {tickHolds,hearths}=await import('../server/holds.js')
const {tickMarches}=await import('../server/marches.js')
const {boatAt,struckRaid}=await import('../server/raids.js')
const {boatTrace,damageBoat}=await import('../server/marine.js')
const {crewAfloat,boatTargets}=await import('../server/getaway.js')
const X=-18350,Z=2231,{sin,cos,PI,round,hypot}=Math
function town(o={}){
 const heard=[],world=new World(undefined,m=>heard.push(m)),p=world.add('k','Tester'),v=world.w.province
 p.ship.active=false;p.travel={x:X,z:Z+8,y:world.atlas.height(X,Z+8),yaw:0,pitch:0,steps:0}
 p.goods.wood=2
 const plan=(kind,x,z,r=0)=>{p.travel.x=x+7;p.travel.z=z;const n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const place=kind=>{for(let r=6;r<44;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError(v,world.atlas,b)){const q=plan(kind,b.x,b.z,b.r);if(q){q.done=true;q.count=q.total;return q}}}}
 const run=(s,until)=>{for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world);tickMarches(world);if(until?.())return true}return false}
 plan('camp',X,Z);const h=v.holds[0],d=v.hearths[h.id];Object.assign(d.stock,{wood:80,stone:60,food:60,ore:6,gold:40});h.grade=1;for(const k of ['store','cabin','cabin','cabin',...(o.tower?['watchtower']:[])])assert.ok(place(k),k)
 run(260,()=>d.folk.length>=2);d.next=1e9;const n=o.souls||5;while(d.folk.length<n)d.folk.push({...d.folk[0],id:900+d.folk.length,n:'Extra Hand'+d.folk.length,t:'strong',j:0,h:0})
 if(o.tower){const b=v.builds.find(b=>b.kind==='watchtower');Object.assign(d.folk[3],{j:b.id,own:0})}
 d.callAt=1e9;d.next=1e9;d.boat=null;d.matter=null;delete d.court
 const s=span(world.w.time);world.w.time+=((300-s)+DAY)%DAY+DAY;d.raidAt=world.w.time;d.raid=o.raid;Object.assign(d.stock,{wood:80,stone:60,food:60,gold:100})
 // Most tests begin on the morning after the first letter.
 if(!o.raid&&!o.before){
  assert.ok(run(8,()=>h.warning))
  assert.ok(h.warning.at>=world.w.time+DAY)
  world.w.time=h.warning.at-35
 }
 const call=()=>hearths(world)[h.id].call,ev=e=>heard.filter(m=>m.type==='hold'&&m.op==='raid'&&m.ev===e),men=()=>v.enemies.filter(e=>e.group==='raid:'+h.id)
 const talk=()=>{assert.ok(run(300,()=>call()?.st==='talk'),'he never spoke: '+JSON.stringify(call()));const b=men()[0];Object.assign(p.travel,{x:b.x,z:b.z+1.6,y:world.atlas.height(b.x,b.z+1.6)});return b}
 const say=s=>world.action(p,{type:'hold',op:'raid',hold:h.id,say:s})
 return {world,heard,p,v,h,d,run,call,ev,men,talk,say,place,stock:d.stock}
}
test('they row in by daylight, line up, and wait to be spoken to',()=>{
 const t=town();assert.ok(t.run(60,()=>t.call()?.k==='raid'),'nobody came');assert.equal(t.d.boat.k,'raid');assert.equal(t.call().size,handsOf(5))
 const b=t.talk();assert.equal(b.name,'Captain Grubb');assert.equal(t.men().length,t.call().size);assert.ok(t.men().every(e=>e.calm&&!e.target))
 assert.ok(hypot(b.x-t.h.x,b.z-t.h.z)>7);assert.equal(t.p.hp,100);assert.ok(t.ev('late').length+t.ev('sight').length===1);assert.ok(t.d.folk.some(q=>q.a==='sleep'||q.a==='run'))
 assert.match(pages({men:3,souls:5,price:18,settle:60,gold:100,town:'X'}).first.text,/Grubb/)
})
test('eighteen crowns and a receipt, and they go home dry',()=>{
 const t=town();t.talk();const gold=t.stock.gold,price=t.call().price;t.say('pay');assert.equal(t.stock.gold,gold-price);assert.ok(t.run(90,()=>t.ev('paid').length));assert.equal(t.men().length,0)
 assert.ok(t.run(400,()=>!t.call()&&!t.d.boat));assert.ok(t.d.raidAt>t.world.w.time+DAY);assert.equal(t.stock.gold,gold-price);assert.ok(!t.d.flags)
})
test('counted and found too many, he remembers another appointment',()=>{
 const t=town({souls:12,tower:true});t.talk();const o={souls:12,towers:1,players:1};assert.ok(strength(o)>=needed(t.call().size));t.say('count');assert.ok(t.ev('counted')[0].ok);assert.ok(t.run(90,()=>t.ev('bluff').length));assert.equal(t.d.flags,1);assert.equal(t.d.raid.won,1)
})
test('counted and found too few, he puts the pencil behind his ear',()=>{
 const t=town({souls:4});t.talk();t.say('count');assert.equal(t.ev('counted')[0].ok,false);assert.ok(t.run(30,()=>t.ev('war').length))
})
test('left to it, the town fights back, and loses no more than it can bear',()=>{
 const t=town({souls:8});t.talk();Object.assign(t.p.travel,{x:X-70,z:Z-60});const had={...t.stock};t.say('x');assert.ok(t.run(80,()=>t.call()?.st==='war'));assert.ok(t.ev('war').length)
 assert.ok(t.run(40,()=>t.d.folk.some(q=>q.a==='whack')),'nobody lifted a pan');assert.ok(t.run(560,()=>!t.call()));assert.equal(t.men().length,0)
 for(const k of ['wood','stone','food'])assert.ok(t.stock[k]>=had[k]*.8,k+' '+t.stock[k]+' of '+had[k]);assert.ok(t.ev('won').length+t.ev('some').length+t.ev('lost').length===1)
 t.run(40);assert.ok(t.d.folk.every(q=>Number.isFinite(q.x)&&!q.dazed))
})
test('knock the captain down and it is over, and what was in the sacks stays',()=>{
 const t=town();const b=t.talk();t.say('fight');t.run(1);const had=t.stock.wood+t.stock.stone+t.stock.food
 t.world.marches.strike(b,{skills:{fighting:0}},400);assert.equal(b.hp,1);assert.ok(b.yield);assert.ok(t.run(120,()=>t.ev('won').length));assert.equal(t.d.flags,1);assert.ok(t.stock.gold>100);assert.ok(t.stock.wood+t.stock.stone+t.stock.food>=had-8);assert.equal(t.ev('yield').length,1)
})
test('a guard in the tower gives more warning, and shoots',()=>{
 const t=town({souls:6,tower:true});t.run(60,()=>t.call()?.k==='raid');assert.ok(t.run(4,()=>t.ev('sight').length));t.talk();t.say('fight');t.heard.length=0;assert.ok(t.run(30,()=>t.heard.some(m=>m.type==='combat'&&m.kind==='arrow'&&!m.hostile)),'no arrow');assert.ok(t.run(60,()=>t.heard.some(m=>m.type==='combat'&&['pierce','head'].includes(m.kind))),'never hit')
})
test('a ball through the bottom of the boat saves everybody the trouble',()=>{
 const t=town();t.run(60,()=>t.call()?.k==='raid');t.run(20);const at=boatAt(t.d.boat,t.world.w.time);assert.equal(struckRaid(t.world,null,{x:at.x+30,z:at.z}),false);assert.ok(struckRaid(t.world,null,{x:at.x+2,z:at.z}))
 assert.equal(t.ev('sunk').length,1);assert.equal(t.d.flags,1);assert.equal(t.men().length,0);t.p.travel.x+=600;assert.ok(t.run(60,()=>!t.call()&&!t.d.boat))
})
test('put in the back of the book, they never come again',()=>{
 const t=town();t.talk();t.say('settle');assert.ok(t.run(90,()=>t.ev('settle').length));assert.ok(t.run(400,()=>!t.call()&&!t.d.boat));t.d.raidAt=0;t.world.w.time+=DAY-span(t.world.w.time)+300;assert.equal(t.run(60,()=>t.call()?.k==='raid'),false)
})
test('seen off three times, he comes back alone and asks for a bed',()=>{
 const t=town({raid:{n:3,won:beaten}});const b=t.talk();assert.ok(t.call().retire);assert.equal(t.men().length,1);assert.ok(b.calm);const n=t.d.folk.length;t.say('take');assert.equal(t.d.folk.length,n+1);assert.equal(t.d.folk.at(-1).n,'Septimus Grubb');assert.equal(t.men().length,0);assert.ok(t.d.raid.over);assert.ok(t.run(200,()=>!t.call()))
})
test('with nobody within hearing he leaves a card, and nothing is taken',()=>{
 const t=town({before:true});Object.assign(t.p.travel,{x:X+9000,z:Z});assert.equal(t.run(60,()=>t.call()),false);t.world.w.time+=DAY-span(t.world.w.time)-160;t.run(200);assert.ok(t.d.log.some(l=>/Grubb/.test(l[1])),'no card')
})
test('whoever goes down in a town of their own wakes up in it',()=>{
 const t=town();t.talk();t.say('fight');t.run(3);t.p.hp=0;t.world.marches.rescue(t.p.travel.id?t.p.travel:t.p);assert.equal(t.p.hp,60);assert.ok(hypot(t.p.travel.x-t.h.x,t.p.travel.z-t.h.z)<60);const e=t.heard.filter(m=>m.type==='expedition'&&m.fell).at(-1);assert.equal(e.fell,t.h.name)
})
test('the first letter comes within a quarter of an hour and gives a full day before launch',()=>{
 const t=town({before:true});delete t.d.raidAt;delete t.d.raid;const now=t.world.w.time;t.run(6);assert.ok(t.d.raidAt>now+DAY*.19&&t.d.raidAt<now+DAY*.37,'due in '+(t.d.raidAt-now)+' s')
 assert.equal(t.ev('soon').length,0);t.d.raidAt=t.world.w.time+140;assert.ok(t.run(8,()=>t.ev('soon').length));assert.ok(!t.call());t.run(60);assert.equal(t.ev('soon').length,1)
 assert.ok(t.h.warning.at>=now+DAY)
 t.world.w.time=t.h.warning.at-60
 assert.equal(t.run(59,()=>t.call()),false)
 assert.ok(t.run(12,()=>t.call()?.k==='raid'),'nobody came');assert.equal(t.ev('soon').length,1);assert.ok(!t.d.soon)
})
test('nobody at home: one card, and he comes when there is somebody to read it',()=>{
 const t=town({before:true}),q=t.p.travel,home={...q},cards=()=>t.d.log.filter(l=>/left his card/.test(l[1])).length;Object.assign(q,{x:X+9000,z:Z});t.d.raidAt=t.world.w.time;const before=cards()
 // Mornings are when the card is found. Two of them pass, and there is still only one.
 for(let i=0;i<2;i++){const w=t.world.w;w.time+=1700-span(w.time);t.run(6);w.time+=2300-span(w.time);t.run(8);w.time+=400;t.run(6)}
 assert.equal(cards()-before,1);assert.equal(t.d.card,1);assert.ok(!t.call(),'he called on an empty town')
 Object.assign(q,home);const w=t.world.w;w.time+=((400-span(w.time))+DAY)%DAY;const back=w.time;t.run(6);assert.equal(t.d.card,2);assert.ok(t.d.raidAt-back>=DAY);w.time=t.d.raidAt-60
 assert.ok(t.run(170,()=>t.call()?.k==='raid'),'he forgot');assert.ok(!t.d.card)
})
test('a fisher called away in the middle of building a stage goes back and builds it',()=>{
 const t=town(),b=t.v.builds.find(b=>b.kind==='store');b.kind='fishery';delete b.stage
 let spot=null;for(let r=8;r<44&&!spot;r+=2)for(let i=0;i<24&&!spot;i++)for(let k=0;k<4&&!spot;k++){const o={...b,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError({...t.v,builds:t.v.builds.filter(a=>a!==b)},t.world.atlas,o)&&stageFor(o,t.world.atlas))spot=o}
 assert.ok(spot);Object.assign(b,{x:spot.x,z:spot.z,r:spot.r});t.d.raidAt=1e9;for(const q of t.d.folk)q.j=0;const q=t.d.folk[1];Object.assign(q,{j:b.id,own:0})
 assert.ok(t.run(400,()=>q.a==='hammer'&&q.j===b.id),'nobody began');assert.ok(!b.stage)
 // The lake is put away at that very moment, and taken out again.
 const world=new World(JSON.parse(JSON.stringify(t.world.save())),()=>{}),w=world.w,o=w.province.builds.find(o=>o.id===b.id);world.add('k','Tester');assert.ok(!o.stage)
 for(let i=0;i<6000&&!o.stage;i++){w.time=round((w.time+.1)*10)/10;tickHolds(world)}
 assert.ok(o.stage,'they never went back to it')
})

test('a shore gun can actually stop a raid while the captain is ashore',()=>{
 const t=town(),{world,p,h,d}=t
 const b=t.place('shoreGun')
 assert.ok(b)
 d.raidAt=1e9
 t.run(2)
 world.action(p,{type:'hold',hold:h.id,op:'staff',to:b.id,n:1})
 const q=d.folk.find(q=>q.j===b.id)
 assert.ok(q?.militia)
 assert.ok(t.run(200,()=>q.a==='gaze'&&hypot(q.x-b.x,q.z-b.z)<2.9),JSON.stringify([q,b.x,b.z]))
 d.raidAt=0
 assert.ok(t.run(60,()=>t.call()?.st==='sail'))
 assert.ok(t.run(240,()=>{tickNavy(world);return d.boat?.sunk}))
 assert.equal(t.ev('sunk').length,1)
 assert.equal(t.men().length,0)
})
// ---- Getting away with it --------------------------------------------------
import {boatAt as poseOf,seatAt,seats} from '../shared/getaway.js'
const loot=o=>Object.values(o||{}).reduce((a,b)=>a+b,0),stores=t=>['wood','stone','food','ore','gold'].reduce((n,k)=>n+t.stock[k],0)
// Robbed, and the boat has just pushed off.
function robbed(o){
 const t=town({souls:8,...o});t.talk();Object.assign(t.p.travel,{x:X-70,z:Z-60});t.had=stores(t)
 for(const q of t.d.folk)q.t='gloomy'
 assert.ok(t.run(80,()=>t.call()?.st==='war'));for(const e of t.men())e.hp=900
 assert.ok(t.run(300,()=>t.call()?.st==='away'||!t.call()),'they never left');assert.equal(t.call()?.st,'away','nothing was taken');for(const m of crewAfloat(t.world,t).men)m.hp=90;return t
}
// An arrow for whoever sits there, from ten metres off.
function arrow(t,i,n=60){
 const at=poseOf(t.d.boat,t.world.w.time),s=seatAt(at,seats.raid[i]),a={x:s.x+10*cos(at.yaw),y:1.3,z:s.z+10*sin(at.yaw)},b={x:s.x-10*cos(at.yaw),y:.9,z:s.z-10*sin(at.yaw)}
 Object.assign(t.p.travel,{x:a.x,z:a.z});const hit=boatTrace(t.world,{...t.p,travel:t.p.travel},a,b);assert.equal(hit?.s.type,'raider','the arrow went through them')
 return damageBoat(t.world,t.p,hit,n*.12,false,n,true)
}
test('they row on for as long as anybody can see them, and only then is it theirs',()=>{
 const t=robbed(),q=t.p.travel,w=t.world.w;assert.equal(t.ev('away').length,1);assert.ok(loot(t.d.boat.got)>0);assert.ok(!t.ev('some').length&&!t.ev('lost').length)
 let last=null,still=0;const follow=()=>{const at=poseOf(t.d.boat,w.time);q.x=at.x;q.z=at.z+150;if(last&&hypot(at.x-last.x,at.z-last.z)<.1)still++;last=at;assert.ok(t.world.atlas.height(at.x,at.z)<.2,'on dry land at '+at.x+' '+at.z)}
 for(let i=0;i<700;i++){t.run(1);assert.ok(t.d.boat,'gone after '+i+' s, '+hypot(last?.x-X,last?.z-Z)+' m out');follow()}
 assert.ok(hypot(last.x-X,last.z-Z)>1300,'only '+hypot(last.x-X,last.z-Z)+' m out');assert.ok(still<12,'she lay still for '+still+' s')
 q.x=last.x+1500;q.z=last.z;t.run(3);assert.ok(!t.d.boat);assert.equal(t.ev('some').length+t.ev('lost').length,1);assert.ok(loot(t.d.loot)>0);assert.ok(t.run(3,()=>!t.call()))
})
test('whoever is hit at the oars lets go of the sack, and it floats',()=>{
 const t=robbed(),b=t.d.boat;t.run(20);const v=b.out.v,m=b.men.find(m=>m[2]&&m[0]);assert.ok(m,'nobody has a sack');const got=loot(b.got),bags=(t.v.loot||[]).length
 assert.ok(arrow(t,m[0],30));assert.ok(t.v.loot===undefined||t.v.loot.length===bags);for(let i=0;i<6&&b.men.find(o=>o[0]===m[0])[1];i++)arrow(t,m[0],60)
 assert.equal(b.men.find(o=>o[0]===m[0])[1],0);const bag=t.v.loot.filter(o=>o.hold===t.h.id);assert.ok(bag.length);assert.ok(loot(b.got)<got);assert.ok(b.out.v<v)
 assert.ok(t.heard.some(o=>o.type==='combat'&&o.kind==='pierce'&&o.fatal))
})
test('without the captain they throw it all in, and what nobody picks up comes home',()=>{
 const t=robbed(),b=t.d.boat;t.run(10);for(let i=0;i<9&&b.men[0][1];i++)arrow(t,0,60)
 assert.equal(t.ev('spilt').length,1);assert.ok(!b.got);assert.ok(!t.d.loot);assert.ok(b.out.v>0,'the others stopped rowing');const before=stores(t),floating=t.v.loot.filter(o=>o.hold===t.h.id).reduce((n,o)=>n+loot(o.goods),0);assert.ok(floating>0)
 t.d.folk.length=0;t.run(310);assert.equal(t.v.loot.filter(o=>o.hold===t.h.id).length,0);assert.ok(stores(t)>=before+floating-.01,stores(t)+' of '+(before+floating))
})
test('a ball sinks her on the way out as well, and she does not vanish under anybody’s eyes',()=>{
 const t=robbed();t.run(25);const at=poseOf(t.d.boat,t.world.w.time);assert.equal(struckRaid(t.world,t.p,{x:at.x+40,z:at.z}),false);assert.ok(struckRaid(t.world,t.p,{x:at.x+2,z:at.z}))
 assert.ok(t.d.boat.sunk);assert.equal(t.ev('spilt').length,1);Object.assign(t.p.travel,{x:at.x+60,z:at.z});t.run(120);assert.ok(t.d.boat);t.p.travel.x+=600;t.run(3);assert.ok(!t.d.boat);assert.ok(t.run(3,()=>!t.call()))
})
test('hit on the way in, fewer of them land, and they do not stop to talk',()=>{
 const t=town({souls:8});assert.ok(t.run(60,()=>t.call()?.k==='raid'));t.run(12);for(let i=0;i<6&&t.d.boat.men[1][1];i++)arrow(t,1,60);assert.equal(t.d.boat.men[1][1],0)
 Object.assign(t.p.travel,{x:X-70,z:Z-60});assert.ok(t.run(120,()=>t.call()?.st==='war'));assert.equal(t.men().length,t.call().size-1);assert.ok(!t.ev('land').length)
})
test('if the lake is put away with the sacks still in the boat, they are back in the store',()=>{
 const t=robbed(),before=stores(t),n=loot(t.d.boat.got),world=new World(JSON.parse(JSON.stringify(t.world.save())),()=>{});world.add('k','Tester');world.w.time+=.1;tickHolds(world)
 const d=world.w.province.hearths[t.h.id];assert.ok(d.raidAt>world.w.time+DAY,'they would come straight back');assert.ok(!d.boat);assert.ok(['wood','stone','food','ore','gold'].reduce((s,k)=>s+d.stock[k],0)>=before+n-.01)
})

test('the captain can be heard across the welcoming line at Button Bay',async()=>{
 const {makeRaids}=await import('../src/raids.js')
 const walker={x:0,z:0,yaw:1.3734},e={id:9,x:3.82,z:3.53}
 const r=makeRaids({walker,hearths:{3:{call:{k:'raid',st:'talk',boss:9}}},w:{province:{holds:[{id:3,x:5,z:-6}],enemies:[e]}}})
 assert.equal(r.at()?.e,e)
 walker.yaw=0
 assert.equal(r.at(),null)
 walker.yaw=1.3734;e.x=8
 assert.equal(r.at(),null)
})

test('the same letter is waiting after a night offline with a visitor in town',()=>{
 const t=town(),{world,h,d,p,run}=t
 const visitor=world.add('visitor','Visitor')
 visitor.travel={...p.travel}
 const {id,at,price}=h.warning
 world.w.time=at-22
 world.remove(p)
 run(2)
 world.w.time+=DAY
 run(2)
 assert.ok(!t.call()&&!d.boat)
 const lake=new World(JSON.parse(JSON.stringify(world.save())))
 const back=lake.add('k','Tester')
 back.travel={...visitor.travel}
 const home=lake.w.province.holds[0]
 const tick=()=>{lake.w.time=round((lake.w.time+.1)*10)/10;tickHolds(lake)}
 tick()
 assert.equal(home.warning.id,id)
 assert.equal(home.warning.price,price)
 assert.ok(Math.abs(home.warning.at-lake.w.time-22)<.2)
 for(let i=0;i<300;i++)tick()
 assert.equal(hearths(lake)[home.id].call?.k,'raid')
})

test('an overdue reprisal gives the whole scouting interval at daybreak',()=>{
 const t=town({raid:{n:1,won:1}}),w=t.world.w
 w.time+=DAY-span(w.time)+60
 assert.ok(t.run(8,()=>t.h.warning))
 assert.equal(t.h.warning.at-w.time,150)
 assert.ok(!t.run(145,()=>t.call()))
 assert.ok(t.run(8,()=>t.call()?.st==='sail'))
})

test('a warning late in the day names the next morning as the departure',()=>{
 const t=town({raid:{n:2,won:1}}),w=t.world.w
 w.time+=1000-span(w.time)
 t.d.raidAt=w.time+150
 assert.ok(t.run(8,()=>t.h.warning))
 assert.equal(t.h.warning.at,w.time-span(w.time)+DAY+60)
 w.time=t.h.warning.at-4
 assert.ok(!t.run(3,()=>t.call()))
 assert.ok(t.run(6,()=>t.call()?.st==='sail'))
})

test('a wet crew keep their wounds, lose the sacks and face both barrels and the blade',()=>{
 const t=robbed(),{p,world,v,d}=t
 t.run(18)
 const a=crewAfloat(world,t),at=poseOf(d.boat,world.w.time),n=a.men.length
 a.men[0].hp=17
 assert.ok(struckRaid(world,p,at))
 const wet=v.enemies.filter(e=>e.swim&&e.hold===t.h.id)
 assert.equal(wet.length,n);assert.equal(wet[0].hp,17)
 assert.ok(!d.boat.got&&!d.boat.men.length&&!v.damageAtSea?.['raid'+t.h.id])
 assert.ok(v.loot.some(o=>o.hold===t.h.id&&o.wet))
 const e=wet.at(-1),q=p.travel
 p.tool='scatter';p.gear.scatter=true;p.loaded={scatter:2}
 Object.assign(q,{x:e.x,y:0,z:e.z+1.45,yaw:0,pitch:-.77})
 world.action(p,{type:'combat',move:'attack'});t.run(.2)
 assert.ok(e.hp<90,'blunderbuss missed the swimmer')
 const other=wet[0]
 t.run(1);p.tool='sword'
 Object.assign(q,{x:other.x,y:0,z:other.z+1.3,yaw:0,pitch:-.72})
 world.action(p,{type:'combat',move:'attack'});t.run(.4)
 assert.ok(other.hp<=0,'sword missed the swimmer')
 if(n>2){
  const last=wet[1];last.hp=15
  assert.ok(t.run(160,()=>last.surrendered&&last.y>=0))
  assert.equal(last.act,'surrender')
  world.marches.strike(last,p,19);assert.ok(last.hp<=0)
  assert.ok(Object.values(p.standing).some(n=>n<0))
 }
})
test('a company can be hit at the oars, at parley, while leaving and after surrender',()=>{
 const t=town(),{world,p}=t
 assert.ok(t.run(60,()=>t.d.boat?.k==='raid'));t.run(13)
 const seat=boatTargets(world,p.travel).find(e=>e.passenger.m.i===1)
 const hp=seat.hp;world.marches.strike(seat,p,8)
 assert.equal(seat.hp,hp-8)
 assert.ok(t.run(160,()=>t.call()?.st==='war'))
 assert.equal(t.men().find(e=>e.index===1).hp,hp-8)
 const u=town(),boss=u.talk(),hit=(e,n)=>u.world.marches.strike(e,u.p,n)
 assert.ok(boss.calm);hit(boss,900);assert.equal(boss.hp,1)
 assert.ok(u.run(5,()=>u.call()?.st==='go'))
 for(const e of u.men()){
  assert.ok(e.leaving);hit(e,900);assert.ok(e.hp<=0)
 }
 assert.ok(Object.values(u.p.standing).some(n=>n<0));assert.ok(u.d.log.some(l=>l[1].includes('given up')))
 assert.ok(u.run(5,()=>u.ev('won').length));assert.equal(u.ev('won').length,1)
})

test('a defender pushed against the cookhouse table goes round it to charge',()=>{
 const {atlas}=new World(),x=X-5,z=Z+9
 const kitchen={kind:'kitchen',x,z,r:0,y:atlas.height(x,z),done:true}
 const feet=footpaths(atlas,{builds:[kitchen],felled:{}},{x:X,z:Z})
 // The crowd can leave a defender in the clearance margin between the
 // shelf and table. A target across the table must not draw them through it.
 const from={x:x+2.15,z:z-.85},to={x:x+2,z:z+2}
 assert.ok(!structureCollision(kitchen,{...from,y:kitchen.y})&&!feet.free(from.x,from.z))
 const p=feet.way(from,to,1.2)
 assert.ok(p&&hypot(p.at(-2)-to.x,p.at(-1)-to.z)<=1.2)
 const q={p,at:0,v:3.5}
 for(let t=0;t<lengthOf(p)/q.v;t+=.1){
  const at=whereIs(q,t)
  assert.ok(!structureCollision(kitchen,{...at,y:kitchen.y}),JSON.stringify(at))
 }
})

// Count consecutive tenths spent driving into the same spot. A guard
// winding up a blow or somebody on the ground is not trying to walk.
test('all seven stages of a raid and the watch get through a furnished yard',t=>{
 const faults=[]
 t.after(()=>{roll=random})
 for(let stage=0;stage<=6;stage++){
  roll=seeded(629+stage)
  const u=town({souls:9,before:true}),{h,d,world,p}=u
  h.grade=5
  const clutter=[]
  for(const kind of ['table','gardenBench','flowerbed','cordwood','kitchen','market','well','rail','wall','deck','deck','deck','lamp']){
   const b=u.place(kind);assert.ok(b,kind);clutter.push(b)
   if(kind==='deck')b.furniture=[{kind:['rack','bench','chest'][clutter.filter(o=>o.kind==='deck').length-1],id:++world.w.serial,x:b.x,z:b.z,r:stage%4}]
  }
  d.raid={n:1,won:0};h.warning={id:'grubb',stage,at:world.w.time,price:30,tactic:['line','gate','climb','powder','torch','ram','line'][stage]}
  Object.assign(p.travel,{x:h.x+3,z:h.z+3})
  const musket={key:'musket',grade:1,condition:100,loaded:1}
  d.folk[0].kit={hand:musket,second:{key:'sword',grade:1,condition:100}}
  assert.ok(u.run(12,()=>u.call()?.k==='raid'))
  const c=crewAfloat(world,u).c,call=c.call
  assert.equal(call.stage,stage)
  let total=0,worst=0,marched=0,inside=0
  const past=new Map()
  function check(who,at,moving){
   const prev=past.get(who),still=moving&&prev&&hypot(at.x-prev.x,at.z-prev.z)<.025
   const stuck=still?prev.stuck+1:0
   past.set(who,{x:at.x,z:at.z,stuck})
   if(!moving)return
   marched++;if(still)total++
   worst=Math.max(worst,stuck)
   if(stuck===11){
    const m=call.men.find(o=>o.e===who),leg=m?.leg
    const goal=m?.aside||m?.way&&{x:m.way[leg],z:m.way[leg+1]}
    const a=goal?Math.atan2(at.x-goal.x,at.z-goal.z):at.a??at.angle
    const pos={x:at.x-.3*sin(a),z:at.z-.3*cos(a),y:at.y??world.atlas.height(at.x,at.z)}
    const blocks=o=>o&&hypot(o.x-pos.x,o.z-pos.z)<.77&&hypot(o.x-pos.x,o.z-pos.z)<hypot(o.x-at.x,o.z-at.z)
    const mate=call.men.find(o=>o.e!==who&&!o.aboard&&o.e.hp>0&&blocks(o.e))
    const folk=d.folk.find(q=>q!==who&&!q.in&&blocks(call.places?.get(q)||whereIs(q,world.w.time)))
    const wall=u.v.builds.find(b=>structureCollision(b,pos,.24))
    const stop=mate?(m?'friend ':'foe ')+mate.e.name:folk?(m?'foe ':'friend ')+folk.n:blocks(p.travel)?(m?'foe':'friend')+' player':wall?'furniture '+wall.kind:'nobody'
    t.diagnostic('stage '+stage+' · '+call.st+' · '+(who.name||who.n)+' against '+stop+' at '+world.w.time)
   }
   // On this slope a deck stands half a metre up. Whoever crosses it walks on it.
   const y=at.y??clutter.reduce((y,b)=>b.kind==='deck'&&Math.max(Math.abs(at.x-b.x),Math.abs(at.z-b.z))<1.6?Math.max(y,b.y):y,world.atlas.height(at.x,at.z))
   const hit=clutter.find(b=>structureCollision(b,{...at,y},0))
   if(hit&&inside++===0)t.diagnostic('stage '+stage+' · '+(who.name||who.n)+' in '+(hit.furniture?.[0]?.kind||hit.kind)+' at '+world.w.time+' · '+[at.x,y,at.z])
  }
  const done=u.run(600,()=>{
   if(call.st==='talk'){
    const boss=call.men[0].e
    Object.assign(p.travel,{x:boss.x,z:boss.z+1});u.say('fight')
    Object.assign(p.travel,{x:h.x-64,z:h.z-42})
   }
   for(const m of call.men){
    const e=m.e
    check(e,e,e.hp>0&&!m.aboard&&(!e.yield||e.leaving)&&!e.wind&&!e.working&&!m.cross&&!(e.stun>world.w.time)&&(e.walk>0||m.lastStep===world.w.time))
   }
   for(const q of d.folk){
    const at=whereIs(q,world.w.time);check(q,at,at.walking)
   }
   return c.call!==call
  })
  t.diagnostic('stage '+stage+' · '+marched/10+' person-seconds walking · '+total/10+' pushing · '+worst/10+' longest · '+inside+' clips')
  assert.ok(done);assert.ok(marched>100)
  if(worst>15||inside)faults.push([stage,worst,inside])
  if(musket.loaded)faults.push([stage,'no shot'])
 }
 assert.deepEqual(faults,[])
})

test('the watch fires the last loaded shot, draws steel and earns thanks by name',()=>{
 const u=town({souls:7}),{h,d,world}=u,q=d.folk[0]
 const gun={key:'musket',grade:1,condition:100,loaded:1}
 q.kit={hand:gun,second:{key:'sword',grade:1,condition:100}}
 d.stock.ammo=0
 const boss=u.talk()
 // Keep the fight going through the reload even on a headshot.
 boss.hp=900;u.say('fight')
 const {call}=crewAfloat(world,u).c
 assert.ok(call.watch.has(q))
 assert.ok(u.run(18,()=>q.fighting==='musket'))
 assert.ok(u.run(20,()=>gun.loaded===0))
 assert.ok(u.run(12,()=>q.fighting==='sword'))
 boss.yield=true
 assert.ok(u.run(120,()=>u.ev('won').length))
 assert.equal(q.fighting,undefined)
 assert.ok(d.log.some(([,s])=>s.includes(q.n)&&s.includes('thanked')))
 assert.ok(u.heard.some(m=>m.id===h.id&&m.op==='cry'&&m.k==='gone'))
})

test('a wounded defender retreats with their weapon before another hit can put them down',()=>{
 const u=town({souls:7}),{world,d}=u,q=d.folk[0]
 q.kit={hand:{key:'sword',grade:1,condition:100}}
 u.talk();u.say('fight')
 const {call}=crewAfloat(world,u).c,m=call.men[1]
 u.run(.4)
 const hit=()=>{
  const at=whereIs(q,world.w.time)
  m.victim=q
  Object.assign(m.e,{x:at.x,z:at.z+1,wind:world.w.time,stun:0})
  u.run(.2)
 }
 hit()
 assert.ok(call.watch.get(q).hurt)
 assert.equal(q.a,'run')
 assert.equal(q.kit.hand.key,'sword')
 hit()
 assert.ok(q.dazed)
 assert.equal(q.fighting,undefined)
 assert.ok(d.rack.sword)
})

test('a tower gunner shoots the issued round from above, then comes down with the sword',()=>{
 const u=town({souls:6,tower:true}),q=u.d.folk[3],b=u.v.builds.find(b=>b.kind==='watchtower')
 q.kit={hand:{key:'musket',grade:1,condition:100,loaded:1},second:{key:'sword',grade:1,condition:100}}
 u.stock.ammo=0
 // A loaded musket can end a first visit in a single shot.
 u.talk().hp=900;u.say('fight')
 assert.ok(u.run(12,()=>u.heard.some(m=>m.type==='combat'&&m.kind==='report'&&m.gun==='musket'&&m.at.y>b.y+8)))
 assert.equal(q.kit.hand.loaded,0)
 assert.ok(u.run(20,()=>q.fighting==='sword'&&!q.in&&u.call().militia.includes(q.id)))
})
