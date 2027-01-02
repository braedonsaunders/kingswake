import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tidings,heed} from '../shared/tidings.js'
import {seeded} from '../shared/rules.js'

const plain=v=>JSON.parse(JSON.stringify(v))
const whole=(t,snap)=>{t.look(snap);return heed(null,plain({rev:t.rev,...snap}))}
const told=(t,q)=>heed(q,JSON.parse(t.since(q.rev)))
const agree=(q,snap,why)=>assert.deepEqual({w:q.w,players:q.players},plain(snap),why)
// Nobody may write into what they were given.
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(freeze)}return o}

test('whoever hears only what is new knows as much as somebody who is told everything',()=>{
 for(let seed=1;seed<=12;seed++){
  const rnd=seeded(seed),pick=a=>a[Math.floor(rnd()*a.length)],t=tidings()
  let serial=9
  const person=id=>({id,name:'P'+id,hp:100,gear:{axe:0},travel:{x:rnd(),z:rnd()}})
  const snap={w:{time:0,serial,weather:{wood:1},race:null,province:{builds:[],logs:{},felled:{},damage:{},holds:[],hearths:undefined}},players:[person(1)]}
  const land=snap.w.province,crowd=[freeze(whole(t,snap))],away=[person(2),person(3),person(4)]
  const deeds=[
   ()=>land.builds.push({id:++serial,kind:'hut',count:0,paid:{wood:1},cost:undefined}),
   ()=>{const b=pick(land.builds);if(b){b.count++;(b.joinery??={})['e'+Math.floor(rnd()*4)]={mat:pick(['pine','shake']),by:[1,rnd()]}}},
   ()=>{const b=pick(land.builds);if(b)land.builds.splice(land.builds.indexOf(b),1)},
   ()=>{const b=pick(land.builds);if(b){land.builds.splice(land.builds.indexOf(b),1);land.builds.unshift(b)}},
   ()=>{const b=pick(land.builds);if(b?.joinery)delete b.joinery},
   ()=>{land.felled['t'+Math.floor(rnd()*30)]=rnd()<.3?-1:snap.w.time},
   ()=>{delete land.felled[pick(Object.keys(land.felled))||'none']},
   ()=>{const id='t'+Math.floor(rnd()*9);if(land.logs[id])delete land.logs[id];else land.logs[id]={id,hits:0,at:NaN}},
   ()=>{const l=pick(Object.values(land.logs));if(l)l.hits++},
   ()=>{if(snap.w.race)delete snap.w.race;else snap.w.race=rnd()<.5?null:{at:rnd()}},
   ()=>{snap.w.weather.wood+=1;snap.w.serial=serial},
   ()=>{land.holds=rnd()<.5?[]:[{id:3,folk:[1,undefined,rnd()]}]},
   ()=>{const p=pick(snap.players);if(p){p.guard=rnd()<.5||undefined;p.travel=rnd()<.2?null:{x:rnd(),z:0};if(rnd()<.2)delete p.gear;else p.gear={axe:Math.floor(rnd()*3)}}},
   ()=>{if(away.length&&rnd()<.4)snap.players.push(away.shift())},
   ()=>{if(snap.players.length&&rnd()<.4)away.push(snap.players.splice(Math.floor(rnd()*snap.players.length),1)[0])}
  ]
  for(let i=0;i<500;i++){
   snap.w.time+=rnd()<.9?.1:0
   for(let n=Math.floor(rnd()*4);n--;)pick(deeds)()
   t.look(snap)
   // Some miss a few, and one misses nearly all of it.
   for(let k=0;k<crowd.length;k++)if(rnd()>(k?k===1?.97:.4:0)){crowd[k]=freeze(told(t,crowd[k]));agree(crowd[k],snap,`seed ${seed}, telling ${i}, person ${k}`)}
   if(i%90===5&&crowd.length<5)crowd.push(freeze(whole(t,snap)))
  }
  for(const q of crowd)agree(told(t,q),snap)
 }
})

test('a house nobody touches is told once and stays the same house',()=>{
 const world=new World(null),{province:land}=world.w,t=tidings()
 for(let i=0;i<300;i++)land.builds.push({id:++world.w.serial,kind:'cottage',x:i*9,z:0,r:0,y:3,done:true,paid:{wood:9},owner:1,joinery:{e00:{kind:'wall',mat:'limewash',by:1}}})
 let q=whole(t,world.snap());const first=q.w.province.builds
 world.w.time+=.1;t.look(world.snap())
 const quiet=t.since(q.rev);assert.ok(quiet.length<600,quiet)
 q=told(t,q);assert.equal(q.w.province.builds,first)
 land.builds[7].joinery.e00.mat='pine';t.look(world.snap())
 assert.ok(t.since(q.rev).length<900)
 const next=told(t,q);assert.notEqual(next.w.province.builds,first);assert.equal(next.w.province.builds[6],first[6]);assert.equal(next.w.province.builds[7].joinery.e00.mat,'pine')
 assert.equal(first[7].joinery.e00.mat,'limewash')
 assert.equal(t.since(q.rev),t.since(q.rev))
})

test('somebody who heard nothing for a long while is told everything, and a gap is noticed',()=>{
 const world=new World(null),p=world.add('ash','Ash'),t=tidings(),land=world.w.province
 land.felled.old=5
 let q=whole(t,world.snap());const early=q
 delete land.felled.old
 for(let i=0;i<6100;i++){world.w.time+=.1;t.look(world.snap())}
 const m=JSON.parse(t.since(early.rev));assert.ok(m.w.province&&!m.p);agree(heed(early,m),world.snap());assert.equal(p.name,'Ash')
 q=told(t,early);world.w.time+=.1;t.look(world.snap());t.look(world.snap())
 assert.equal(heed(early,JSON.parse(t.since(q.rev))),null)
 assert.equal(heed(null,JSON.parse(t.since(q.rev))),null)
})

test('a skipped report, crossing the spyglass horizon, shared decks and returning to the chart',()=>{
 let eye
 const t=tidings(),view=t.view(1,()=>eye),far=t.view(2)
 const at=x=>({x,z:0}),a={id:1,travel:at(0),ship:{id:1,...at(0)},kin:[2]}
 const b={id:2,travel:at(4000),gear:{axe:true},ship:{id:2,...at(4000),fit:{frame:'iron'}}}
 const land={builds:[],justice:{stops:{a:3}},casualties:{a:20},tracks:{elk:at(4000)},bodies:[{id:7,...at(4000)}],loot:[{id:9,...at(4000)}],piles:[{id:4,...at(4000)}],enemies:[{id:11,...at(4000)}],vehicles:{3:{owner:2,...at(4000)},4:{owner:5,...at(4000)}}}
 const fleet={shots:[{id:1,...at(4000)},{id:9,...at(4000)}],enemies:[],events:[]}
 const snap={w:{time:0,province:land,traffic:[{id:-1,...at(4000)}],fleet},players:[a,b]}
 const look=()=>{snap.w.time+=.1;t.look(snap)}
 look()
 let q=heed(null,plain({rev:t.rev,...t.welcome(view)}))
 const next=()=>{look();q=heed(q,JSON.parse(t.since(q.rev,view)));assert.equal(q.w.time,snap.w.time)}
 assert.equal(q.players[1].gear,undefined)
 assert.deepEqual(Object.keys(q.w.province.vehicles),['3'])
 assert.deepEqual(q.w.fleet.shots,[fleet.shots[0]])
 assert.equal(t.welcome(far).w.traffic.length,1)
 for(let i=0;i<9;i++){b.travel.x++;next();assert.equal(q.players[1].travel.x,4000)}
 next();assert.equal(q.players[1].travel.x,4009)
 a.travel.x=3309;look();land.justice.stops.a++;next()
 agree(q,snap)
 a.travel.x=0;next()
 assert.equal(q.players[1].gear,undefined)
 assert.equal(q.w.traffic.length,0);assert.deepEqual(q.w.province.tracks,{})
 for(const k of ['bodies','loot','piles','enemies'])assert.deepEqual(q.w.province[k],[])
 assert.equal(q.w.province.vehicles[4],undefined)
 assert.equal(q.w.province.justice.stops.a,4);assert.equal(q.w.province.casualties.a,20)
 b.ship=a.ship;next();assert.deepEqual(q.players[1],b)
 b.ship={id:2,...at(4000)};a.travel.deck=b.travel.deck={id:'galley'};next()
 assert.deepEqual(q.players[1],b)
 a.soar=true;next();agree(q,snap)
 delete a.travel.deck
 eye=at(-44000);next();assert.equal(q.w.traffic.length,0)
 eye=at(4000);next();agree(q,snap)
 eye=at(44000);next();assert.equal(q.w.traffic.length,0)
 delete a.soar;next()
 assert.equal(q.players[1].gear,undefined)
})

test('two crews can take changes to sailing ships without losing stores or telling an older page to patch',()=>{
 const t=tidings(),at=x=>({x,z:0}),ship=id=>({id,...at(0),fit:{frame:'fir'},goods:{grain:8},officers:[{name:'West'}]})
 const a={id:1,ship:ship(1)},b={id:2,ship:ship(2)},land={builds:[],berths:[ship(3),ship(4)]}
 const snap={players:[a,b],w:{time:0,province:land}},look=()=>{snap.w.time+=.1;t.look(snap)}
 look()
 const viewers=[1,2,1].map((id,i)=>{
  const view=t.view(id)
  return {view,modern:i!==2,q:freeze(heed(null,plain({rev:t.rev,...t.welcome(view)})))}
 })
 function next(){
  look()
  return viewers.map(o=>{
   const m=JSON.parse(t.since(o.q.rev,o.view,o.modern))
   o.q=freeze(heed(o.q,m))
   agree(o.q,snap)
   return m
  })
 }
 a.ship.x++;b.ship.z++;land.berths[0].x++
 const [one,two,old]=next()
 assert.deepEqual(one,two)
 assert.deepEqual(one.berths,[[{x:1}],null])
 assert.deepEqual(one.p[0][1].ship,[{x:1}])
 assert.ok(!JSON.stringify(one).includes('grain'))
 assert.deepEqual(old.v[0].berths,land.berths)
 assert.deepEqual(old.p[0][1].ship,a.ship)
 a.ship.goods.grain--;delete b.ship.fit;land.berths[1].officers[0].name='East'
 land.berths[0].goods=undefined
 next()
 land.berths.reverse();a.ship=ship(5)
 const [swap]=next()
 assert.deepEqual(swap.v[0].berths,plain(land.berths))
 assert.deepEqual(swap.p[0][1].ship,a.ship)
 land.berths.pop();delete b.ship;next()
 b.ship=ship(6);land.berths.push(ship(7));next()
 a.ship.x++;land.berths[1].x++;look()
 a.ship.z++;land.berths[0].z++
 const [gap]=next()
 assert.deepEqual(gap.v[0].berths,land.berths)
 assert.deepEqual(gap.p[0][1].ship,a.ship)
 b.ship.x=4000;look()
 const o=viewers[0],listen=()=>o.q=freeze(heed(o.q,JSON.parse(t.since(o.q.rev,o.view,true))))
 assert.equal(listen().players[1].ship.goods,undefined)
 b.ship.x=0;b.ship.goods.grain=2;look()
 agree(listen(),snap)
 b.ship.x++;look();agree(listen(),snap)
})
