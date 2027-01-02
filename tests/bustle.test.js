import {smallTown} from '../shared/smallHours.js'
import {atPost} from '../shared/attend.js'
import {vendorsOf} from '../shared/citizens.js'
import test from 'node:test'
import {eveningTown} from '../shared/streetEvening.js'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {rounds,prepareRounds,way} from '../shared/rounds.js'
import {propSize} from '../shared/streetSizes.js'
import {Group} from 'three'
import {makeBustle,survey,whereabouts} from '../src/bustle.js'

const atlas=loadAtlas(),plan=d=>{const s=survey(d);for(;;){const r=s.next();if(r.done)return r.value}}
const towns=atlas.ports.map(p=>{const d=district(atlas,p);return {p,d,...plan(d)}})

test('every town is busy by day, quieter late, and never empty',()=>{
 for(const {p,d,list} of towns){
  const at=t=>list.filter(q=>whereabouts(q,t)).length
  assert.ok(at(60)>=60,`${p.id} has ${at(60)} people about in the morning`)
  assert.ok(at(1100)>=80,`${p.id} has ${at(1100)} people about in the afternoon`)
  // Count the actual night population, including named residents, the inn and patrol.
  // Requiring eight ordinary strollers kept the market busy all night.
  const day=rounds(d),late=at(2000)+d.npc.length+day.who.filter(q=>day.at(q.k,2000)).length+vendorsOf(d).filter(q=>atPost(q,2000)).length
  assert.ok(late>=8&&late<at(1100)*.5,`${p.id} has ${late} people about at night`)
 }
})
test('everybody sees the same crowd',()=>{
 const p=atlas.ports[0],a=plan(district(atlas,p)),b=plan(district(atlas,p))
 assert.deepEqual(a.goods,b.goods);assert.equal(a.list.length,b.list.length)
 a.list.forEach((q,i)=>assert.deepEqual(whereabouts(q,777),whereabouts(b.list[i],777)))
})
test('nobody walks through a wall, over the water or in jumps',()=>{
 let bad=0,all=0,ways=0,shut=0
 for(const {p,d,list} of towns){
  const {map}=rounds(d)
  for(const q of list){
   let last=null
   for(let t=300;t<620;t+=.5){
    const w=whereabouts(q,t);if(!w){last=null;continue}
    if(last&&w.walking&&last.walking)assert.ok(Math.hypot(w.x-last.x,w.z-last.z)<1.7,`${p.id}: a ${q.as} jumps at ${t}`)
    if(w.walking&&q.lane&&Math.round(t*2)%8===0){const o=d.world(w.x,w.z);ways++;if(d.blocked(o.x,o.z)||d.level(w.x,w.z)<.25)shut++}
    else if(w.walking&&Math.round(t*2)%8===0){all++;if(!map.near(w.x,w.z,1))bad++}
    last=w
   }
  }
 }
 assert.ok(ways>3000);assert.ok(shut/ways<.012,`${shut} of ${ways} steps on the lanes are through something`)
 assert.ok(all>5000);assert.ok(bad/all<.004,`${bad} of ${all} steps are off the paving`)
})
test('the goods stand on the ground and off the middle of the street',()=>{
 for(const {p,d,goods} of towns){assert.ok(goods.length>40,p.id);for(const [n,x,y,z] of goods){assert.ok(y>.9,`${p.id}: ${n} at ${x.toFixed(1)},${z.toFixed(1)} is under water`);assert.ok(y-d.level(x,z)<1.6,`${p.id}: ${n} floats`)}}
})

test('children are called in before dusk, porters and anglers go home, the watch stays out',()=>{
 for(const {p,d,list} of towns){
  const day=rounds(d),calls=list.filter(q=>q.kind==='call')
  assert.ok(calls.length||!list.some(q=>q.kind==='tag'),p.id+' needs a supper call')
  for(const q of calls)assert.equal(whereabouts(q,q.on+1).clip,'wave')
  for(const q of list){
   if(['lad','cub','lass'].includes(q.as))assert.equal(whereabouts(q,1380),null,p.id+' child at 20:00')
   if(q.job==='porter'||q.kind==='angler')assert.equal(whereabouts(q,1450),null,p.id+' after work')
   // Whoever lights the lamps is out until the last one burns.
   if(!eveningTown(d)&&!smallTown(d)&&whereabouts(q,1580))assert.ok(q.kind==='lamps'||q.kind==='walk'&&q.job!=='porter',p.id+' '+q.kind)
  }
  const outside=day.who.filter(w=>{
   const q=day.at(w.k,1580)
   return q&&!q.indoors&&!q.supper
  })
  assert.ok(outside.length&&outside.every(w=>w.kind==='guard'),p.id)
  if(!eveningTown(d))assert.ok(list.filter(q=>whereabouts(q,1580)).length<=10,p.id)
 }
})

test('the approach to a public doorway is free of market tables and stools',()=>{
 for(const {d,goods} of towns)for(const o of d.lots)if(o.great||o.hall){
  const half=(o.great||o.hall).door/2
  for(const [k,x,,z] of goods)if(['table','stool','bench'].includes(k)){
   const ahead=z-o.z-o.d/2
   assert.ok(ahead<0||ahead>5||Math.abs(x-o.x)>half+.35,d.port.id+' '+k)
  }
 }
})

test('Surveying two streets between other journeys gives the same errands as a direct visit',()=>{
 const pair=['white','oak'].map(id=>{
  const p=atlas.ports.find(p=>p.id===id)
  return [district(atlas,{...p}),rounds(district(atlas,{...p}))]
 })
 for(const [d] of pair){
  assert.equal(prepareRounds(d),false)
  assert.equal(prepareRounds(d),false)
 }
 for(const [,{map,ok}] of pair)way(map,ok[0],ok.at(-1))
 // Arrive early at the first town. Let the second finish in slices.
 rounds(pair[0][0])
 while(!prepareRounds(pair[1][0])){}
 for(const [d,expected] of pair){
  const actual=rounds(d)
  assert.equal(prepareRounds(d),true)
  assert.deepEqual(actual.ok,expected.ok)
  assert.deepEqual(actual.talk,expected.talk)
  for(const {k} of expected.who)for(const t of [679,1285,1490])assert.deepEqual(actual.at(k,t),expected.at(k,t))
 }
})

test('the title prepares each trade once without putting actors on the street',()=>{
 const {d,list}=towns[0],seen=[]
 const site={root:new Group(),d}
 const crowd=makeBustle(site,{*prepareWalk(roles){for(const as of roles){seen.push(as);yield}}})
 const job=crowd.prepare()
 assert.equal(job.next().done,false)
 assert.equal(crowd.here.length,0)
 while(!job.next().done){}
 assert.deepEqual(seen,[...new Set(list.map(q=>q.as))])
 assert.equal(crowd.here.length,0)
 assert.equal(crowd.ready,false)
 crowd.dispose()
 assert.equal(site.root.children.length,0)
})
test('Turning away during an approach releases the walkers without placing them',()=>{
 const d=towns.find(t=>t.p.id==='oak').d,root=new Group()
 let joined=0,left=0
 const crowd=makeBustle({d,root},{
  add(){joined++;return {put(){assert.fail('placed before arrival')},leave(){left++}}},
  *prepareWalk(){}
 })
 const job=crowd.prepare({w:{time:675}})
 while(!joined)assert.equal(job.next().done,false)
 assert.equal(joined,4)
 assert.equal(crowd.count(),0)
 job.return()
 crowd.dispose()
 assert.equal(left,joined)
 assert.equal(root.children.length,0)
})
test('street sitters with tails or folded wings have room behind them',()=>{
 let seats=0
 for(const {p,list,goods} of towns)for(const q of list){
  if(q.clip!=='sit'||!['vesk','krell'].includes(q.look.people))continue
  for(const [kind,x,,z,,k] of goods)if(Math.hypot(x-q.x,z-q.z)<.55){
   assert.notEqual(kind,'bench',p.id)
   if(kind==='stool'&&(q.kind==='rest'||q.scene==='stew')){
    assert.ok(Math.abs(propSize.stool[1]*k-.43-q.rise)<.001,p.id)
    seats++
   }
  }
 }
 assert.ok(seats>0)
})

test('the three shared capitals divide their dressed street crowds evenly among seven peoples',()=>{
 const shared=towns.filter(({p})=>p.people?.length===7)
 assert.equal(shared.length,3)
 for(const {p,list} of shared){
  const counts=p.people.map(k=>list.filter(q=>(q.look.people||'human')===k).length)
  assert.equal(counts.reduce((a,b)=>a+b),list.length)
  assert.ok(Math.max(...counts)-Math.min(...counts)<=1,p.id+' '+counts)
 }
})
